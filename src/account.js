import { local as localStorage } from './storage.js'
import { SERVER_URL, sendName, verifiedToken, setSessionToken } from './net.js'
import { adHost, isCrazyGames, crazyGamesReady } from './platform.js'
import { shop } from './wardrobe.js'
import { language } from './i18n.js'

const SESSION_KEY = isCrazyGames() ? 'meowbo-cg-guest' : 'meowbo-account'

function api(path) {
  return SERVER_URL + '/' + path.replace(/^\/+/, '')
}

function readStoredSession() {
  try {
    const raw = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    if (raw && typeof raw.token === 'string' && raw.token.length >= 32) return raw
  } catch {
    // Ignore storage errors.
  }
  return null
}

function writeStoredSession(token, accountId) {
  try {
    if (token) localStorage.setItem(SESSION_KEY, JSON.stringify({ token, accountId }))
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    // Ignore storage errors.
  }
}

async function reqJson(path, { method = 'GET', token = '', body } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const res = await fetch(api(path), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `http_${res.status}`)
    err.code = data.error || `http_${res.status}`
    err.status = res.status
    throw err
  }
  return data
}

let gsiPromise = null
function loadGoogleOAuth() {
  if (window.google?.accounts?.oauth2)
    return Promise.resolve(window.google.accounts.oauth2)
  if (!gsiPromise) {
    gsiPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = 'https://accounts.google.com/gsi/client'
      s.async = true
      s.defer = true
      s.onload = () =>
        window.google?.accounts?.oauth2
          ? resolve(window.google.accounts.oauth2)
          : reject(new Error('gsi_missing'))
      s.onerror = () => {
        gsiPromise = null
        reject(new Error('gsi_unavailable'))
      }
      document.head.append(s)
    })
  }
  return gsiPromise
}

export function createAccountClient({ applySave, collectLocalSave }) {
  const listeners = new Set()
  let state = {
    status: 'loading', // 'loading' | 'ready' | 'offline'
    env: 'prod',
    dbReady: false,
    googleClientId: '',
    crazyGames: isCrazyGames(),
    cgAccountAvailable: false,
    token: readStoredSession()?.token || '',
    account: null, // { id, isGuest, providers: [...], env }
    syncState: 'idle', // 'idle' | 'saving' | 'saved' | 'error'
  }
  setSessionToken(state.token)
  let suppressSave = false
  let saveTimer = null
  let pendingSave
  let revision = 0
  let lastSaveSig = ''
  let googleTokenClient = null
  let googlePending = null

  function saveSignature(save) {
    if (!save) return ''
    return JSON.stringify([
      save.nickname || '',
      Boolean(save.verified),
      Number(save.balance) || 0,
      Number(save.nextAd) || 0,
      save.hunt || {},
      save.outfit || {},
      save.owned || [],
      save.favorites || [],
    ])
  }

  function emit() {
    for (const fn of listeners) fn({ ...state })
  }

  function applyCloudPayload(payload, { forceReplace = false } = {}) {
    if (!payload?.save || (!payload.account && !state.account)) throw new Error('invalid_profile')
    let changed = false
    if (payload.token) {
      state.token = payload.token
      setSessionToken(state.token)
      // Reauthenticate portal users through the SDK on each launch. Only a guest
      // session can be restored without confirming the current CrazyGames user.
      if (state.crazyGames && !payload.account?.isGuest) writeStoredSession('', '')
      else writeStoredSession(payload.token, payload.account?.id || '')
      changed = true
    }
    if (payload.account) {
      const nextAcc = JSON.stringify(payload.account)
      if (nextAcc !== JSON.stringify(state.account)) changed = true
      state.account = payload.account
      state.env = payload.account.env || state.env
    }
    if (payload.save) {
      const sig = saveSignature(payload.save)
      if (!forceReplace || sig !== lastSaveSig) {
        lastSaveSig = sig
        changed = true
        suppressSave = true
        try {
          applySave(payload.save, { forceReplace })
        } finally {
          suppressSave = false
        }
      }
    }
    if (state.status !== 'ready' || state.syncState !== 'saved') changed = true
    state.status = 'ready'
    state.syncState = 'saved'
    if (changed) emit()
  }

  function buildSaveBody() {
    const local = collectLocalSave()
    const snap = shop.snapshot()
    return {
      nickname: local.nickname,
      verifiedToken: verifiedToken(),
      balance: snap.balance,
      nextAd: snap.nextAd,
      hunt: snap.hunt,
      outfit: snap.outfit,
      owned: snap.owned,
      favorites: local.favorites,
      language,
    }
  }

  // Serialize writes so a slower earlier save cannot undo a purchase.
  function pushSaveNow() {
    pendingSave = pendingSave ? pendingSave.then(writeSave) : writeSave()
    return pendingSave
  }

  async function writeSave() {
    clearTimeout(saveTimer)
    saveTimer = null
    if (suppressSave || !state.token || !state.dbReady) return
    revision++
    state.syncState = 'saving'
    emit()
    try {
      const res = await reqJson('save', {
        method: 'PUT',
        token: state.token,
        body: buildSaveBody(),
      })
      if (!res?.save) throw new Error('invalid_save')
      lastSaveSig = saveSignature(res.save)
      state.syncState = 'saved'
      emit()
    } catch (err) {
      if (err.status === 401) {
        // Session expired — re-provision guest cleanly
        state.token = ''
        setSessionToken('')
        writeStoredSession('', '')
        await ensureGuest().catch(() => {
          state.status = 'offline'
          emit()
        })
        return
      }
      state.syncState = 'error'
      emit()
    }
  }

  function scheduleSave(delayMs = 550) {
    if (suppressSave || !state.token || !state.dbReady) return
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      pushSaveNow().catch(() => {})
    }, delayMs)
  }

  async function ensureGuest(initialSave = null) {
    const res = await reqJson('auth/guest', {
      method: 'POST',
      body: { save: initialSave || buildSaveBody() },
    })
    applyCloudPayload(res, { forceReplace: Boolean(initialSave) })
    return res
  }

  let cgPending, cgListening = false, cgPrompt = false
  function authWithCrazyGames(crazy) {
    cgPending ??= exchangeCrazyGames(crazy).finally(() => { cgPending = null })
    return cgPending
  }

  async function exchangeCrazyGames(crazy) {
    if (!crazy?.user) return false
    const user = await crazy.user.getUser().catch(() => null)
    if (!user) return false
    const cgToken = await crazy.user.getUserToken({ signingKeyType: 'IN_GAME_AUTH' })
    const res = await reqJson('auth/crazygames', {
      method: 'POST',
      token: state.token,
      body: {
        token: cgToken,
        linkCurrent: state.account?.isGuest === true,
        save: buildSaveBody(),
      },
    })
    applyCloudPayload(res, { forceReplace: true })
    return true
  }

  async function init() {
    try {
      const cfg = await reqJson('auth/config')
      state.env = cfg.env || state.env
      state.dbReady = Boolean(cfg.dbReady)
      state.googleClientId = state.crazyGames ? '' : cfg.googleClientId || ''
      if (!isCrazyGames() && state.googleClientId) {
        prepareGoogleClient().catch(() => {})
      }
      if (!state.dbReady) {
        state.status = 'offline'
        emit()
        return
      }

      if (state.token) {
        try {
          const me = await reqJson('auth/me', { token: state.token })
          applyCloudPayload(me, { forceReplace: true })
        } catch (err) {
          if (err.status === 401) {
            state.token = ''
            setSessionToken('')
            writeStoredSession('', '')
          } else {
            throw err
          }
        }
      }

      // Resolve the portal identity before joining a room or provisioning a new guest.
      if (state.crazyGames && cfg.crazyGamesConfigured) {
        const crazy = await crazyGamesReady()
        state.cgAccountAvailable = Boolean(crazy?.user?.isUserAccountAvailable)
        if (state.cgAccountAvailable) {
          if (!cgListening) {
            crazy.user.addAuthListener?.((user) => {
              if (user && !cgPrompt) authWithCrazyGames(crazy).catch(() => {})
            })
            cgListening = true
          }
          if (await authWithCrazyGames(crazy).catch(() => false)) return
        }
        emit()
      }
      if (!state.token) await ensureGuest()
    } catch {
      state.status = 'offline'
      emit()
    }
  }

  async function exchangeGoogleToken(accessToken) {
    if (!accessToken) throw new Error('missing_token')
    const res = await reqJson('auth/google', {
      method: 'POST',
      token: state.token,
      body: {
        accessToken,
        save: buildSaveBody(),
      },
    })
    applyCloudPayload(res, { forceReplace: !res.upgraded })
    return res
  }

  async function prepareGoogleClient() {
    if (isCrazyGames() || !state.googleClientId) return null
    if (googleTokenClient) return googleTokenClient
    const oauth2 = await loadGoogleOAuth()
    if (!googleTokenClient) {
      googleTokenClient = oauth2.initTokenClient({
        client_id: state.googleClientId,
        scope: 'openid email profile',
        callback: async (response) => {
          const pending = googlePending
          googlePending = null
          if (!pending) return
          if (!response || response.error || !response.access_token) {
            const err = new Error(response?.error || 'cancelled')
            err.code =
              response?.error === 'access_denied' ? 'cancelled' : response?.error || 'auth_failed'
            pending.reject(err)
            return
          }
          try {
            const res = await exchangeGoogleToken(response.access_token)
            pending.resolve(res)
          } catch (err) {
            pending.reject(err)
          }
        },
        error_callback: (errObj) => {
          const pending = googlePending
          googlePending = null
          if (!pending) return
          const code =
            errObj?.type === 'popup_closed' ? 'cancelled' : errObj?.type || 'popup_failed'
          const err = new Error(code)
          err.code = code
          pending.reject(err)
        },
      })
    }
    return googleTokenClient
  }

  function signInGoogle() {
    if (isCrazyGames() || !state.googleClientId) {
      return Promise.reject(new Error('google_unavailable'))
    }
    // Synchronously request token when client is preloaded so popup blockers never interfere.
    const invoke = (client) =>
      new Promise((resolve, reject) => {
        if (googlePending) {
          const prev = googlePending
          googlePending = null
          const cancel = new Error('cancelled')
          cancel.code = 'cancelled'
          prev.reject(cancel)
        }
        googlePending = { resolve, reject }
        try {
          client.requestAccessToken({ prompt: 'select_account' })
        } catch (err) {
          googlePending = null
          reject(err)
        }
      })
    if (googleTokenClient) return invoke(googleTokenClient)
    return prepareGoogleClient().then((client) => {
      if (!client) throw new Error('google_unavailable')
      return invoke(client)
    })
  }

  async function signInCrazyGames() {
    const crazy = adHost()?.crazy
    if (!crazy?.user || !state.cgAccountAvailable) throw new Error('cg_unavailable')
    cgPrompt = true
    try {
      await crazy.user.showAuthPrompt()
      return await authWithCrazyGames(crazy)
    } finally {
      cgPrompt = false
    }
  }

  async function signOut() {
    if (isCrazyGames()) return
    const oldToken = state.token
    if (oldToken) {
      await reqJson('auth/logout', { method: 'POST', token: oldToken }).catch(() => {})
    }
    state.token = ''
    setSessionToken('')
    writeStoredSession('', '')
    // Create a clean fresh guest account
    const words = ['Meow', 'Kitten', 'Fox', 'Lynx', 'Puma', 'Neko', 'Mochi', 'Boba', 'Cloud', 'Pixel']
    const freshNick =
      words[Math.floor(Math.random() * words.length)] +
      '_' +
      Math.floor(1000 + Math.random() * 9000)
    const freshSave = {
      nickname: freshNick,
      verifiedToken: '',
      balance: 10,
      nextAd: 0,
      outfit: {},
      owned: [],
      favorites: [],
      language,
    }
    await ensureGuest(freshSave)
    sendName(freshNick, '')
  }

  async function confirmPortalLink() {
    if (!state.crazyGames) return
    const user = adHost()?.crazy?.user
    if (!user?.isUserAccountAvailable) return
    if (!(await user.getUser())) return
    const consent = await user.showAccountLinkPrompt()
    if (consent?.response !== 'yes') {
      const err = new Error('cancelled')
      err.code = 'cancelled'
      throw err
    }
  }

  async function createTransferCode() {
    await confirmPortalLink()
    if (!state.token) await ensureGuest()
    await pushSaveNow()
    return reqJson('auth/transfer/create', {
      method: 'POST',
      token: state.token,
    })
  }

  async function redeemTransferCode(code) {
    await confirmPortalLink()
    const res = await reqJson('auth/transfer/redeem', {
      method: 'POST',
      token: state.token,
      body: { code },
    })
    applyCloudPayload(res, { forceReplace: true })
    return res
  }

  async function flushBeforeServerOp() {
    if (!state.dbReady) throw new Error('offline')
    if (!state.token) await ensureGuest()
    await pendingSave
    if (saveTimer || state.syncState === 'error') await pushSaveNow()
  }

  async function exchangeHuntTokens(packId) {
    await flushBeforeServerOp()
    const res = await reqJson('hunt/exchange', {
      method: 'POST',
      token: state.token,
      body: { packId },
    })
    if (res.ok && res.save) {
      applyCloudPayload({ save: res.save }, { forceReplace: false })
    }
    return res
  }

  async function selectHuntBat(id) {
    await flushBeforeServerOp()
    const res = await reqJson('hunt/bat', {
      method: 'POST',
      token: state.token,
      body: { id },
    })
    if (res.ok && res.save) {
      applyCloudPayload({ save: res.save }, { forceReplace: false })
    }
    return res
  }

  async function claimHuntWin(round) {
    await flushBeforeServerOp()
    const res = await reqJson('hunt/win', {
      method: 'POST',
      token: state.token,
      body: { round },
    })
    if (res.ok && res.save) {
      applyCloudPayload({ save: res.save }, { forceReplace: false })
    }
    return res
  }

  async function startAd(placement) {
    if (!state.dbReady) throw new Error('offline')
    if (!state.token) await ensureGuest()
    // A successful claim restores the whole profile, including recent bat purchases.
    await pendingSave
    if (saveTimer || state.syncState === 'error') await pushSaveNow()
    if (state.syncState !== 'saved') throw new Error('sync_pending')
    const res = await reqJson('ads/start', {
      body: { placement },
      method: 'POST',
      token: state.token,
    })
    if (!res.allowed && Number.isSafeInteger(res.nextAd)) {
      suppressSave = true
      try {
        shop.restore({ ...shop.snapshot(), nextAd: res.nextAd })
      } finally {
        suppressSave = false
      }
    }
    return res
  }

  async function claimAdReward(adSessionId) {
    if (!state.dbReady || !state.token) throw new Error('offline')
    const res = await reqJson('ads/claim', {
      method: 'POST',
      token: state.token,
      body: { adSessionId },
    })
    if (res.ok && res.save) {
      applyCloudPayload({ save: res.save }, { forceReplace: false })
    } else if (!res.ok && Number.isSafeInteger(res.nextAd)) {
      suppressSave = true
      try {
        shop.restore({ ...shop.snapshot(), nextAd: res.nextAd })
      } finally {
        suppressSave = false
      }
    }
    return res
  }

  // Auto-sync wardrobe changes to PostgreSQL
  shop.onPersist(() => {
    scheduleSave(550)
  })

  // Flush pending save before tab closes if possible
  addEventListener('pagehide', () => {
    if (saveTimer && state.token && state.dbReady) {
      clearTimeout(saveTimer)
      saveTimer = null
      fetch(api('save'), {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${state.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(buildSaveBody()),
        keepalive: true,
      }).catch(() => {})
    }
  })

  async function refreshSave({ force = false } = {}) {
    if (suppressSave || state.syncState === 'saving') return null
    if (!state.token || !state.dbReady) return false
    if (state.syncState === 'error' || (force && saveTimer)) {
      await pushSaveNow()
      return state.syncState === 'saved'
    }
    if (saveTimer) return null
    const token = state.token
    const start = revision
    try {
      const me = await reqJson('auth/me', { token })
      if (start !== revision || token !== state.token || saveTimer) return null
      if (!me.account || !me.save) throw new Error('invalid_profile')
      if (!force && shop.fitting) return true
      applyCloudPayload(me, { forceReplace: true })
      return true
    } catch (err) {
      if (start !== revision || token !== state.token) return false
      if (err?.status === 401) {
        state.token = ''
        setSessionToken('')
        writeStoredSession('', '')
        try {
          await ensureGuest()
          return true
        } catch { /* Retry from the lobby. */ }
      }
      return false
    }
  }

  async function uploadAvatar(blob) {
    if (!state.token || !blob) return null
    try {
      const res = await fetch(api('account/avatar'), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${state.token}`,
          'Content-Type': 'image/webp',
        },
        body: blob,
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) return null
      return await res.json().catch(() => null)
    } catch {
      return null
    }
  }

  async function friendsList() {
    if (!state.token) return { friends: [], incoming: [], outgoing: [] }
    return reqJson('friends/list', { token: state.token })
  }

  async function friendsSearch(q) {
    if (!state.token || !q.trim()) return { results: [] }
    return reqJson(`friends/search?q=${encodeURIComponent(q.trim())}`, {
      token: state.token,
    })
  }

  async function friendsRequest(targetId) {
    return reqJson('friends/request', {
      method: 'POST',
      token: state.token,
      body: { targetId },
    })
  }

  async function friendsRespond(requesterId, action) {
    return reqJson('friends/respond', {
      method: 'POST',
      token: state.token,
      body: { requesterId, action },
    })
  }

  async function friendsRemove(targetId) {
    return reqJson('friends/remove', {
      method: 'POST',
      token: state.token,
      body: { targetId },
    })
  }

  return {
    init,
    refreshSave,
    scheduleSave,
    pushSaveNow,
    uploadAvatar,
    roomPlayers: () => reqJson('friends/room', { token: state.token }),
    profile: id => reqJson('friends/profile?id=' + encodeURIComponent(id), { token: state.token }),
    friendsList,
    friendsSearch,
    friendsRequest,
    friendsRespond,
    friendsRemove,
    signInGoogle,
    signInCrazyGames,
    signOut,
    createTransferCode,
    redeemTransferCode,
    startAd,
    claimAdReward,
    exchangeHuntTokens,
    selectHuntBat,
    claimHuntWin,
    getState: () => ({ ...state }),
    watch(fn) {
      listeners.add(fn)
      fn({ ...state })
      return () => listeners.delete(fn)
    },
  }
}
