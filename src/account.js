import { SERVER_URL, sendName, verifiedToken } from './net.js'
import { adHost, isCrazyGames, whenHostReady } from './platform.js'
import { shop } from './wardrobe.js'
import { language } from './i18n.js'

const SESSION_KEY = 'meowbo-account'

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
function loadGoogleGsi() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id)
  if (!gsiPromise) {
    gsiPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = 'https://accounts.google.com/gsi/client'
      s.async = true
      s.defer = true
      s.onload = () =>
        window.google?.accounts?.id
          ? resolve(window.google.accounts.id)
          : reject(new Error('gsi_missing'))
      s.onerror = () => reject(new Error('gsi_unavailable'))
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
  let suppressSave = false
  let saveTimer = null
  let gsiInitializedFor = ''

  function emit() {
    for (const fn of listeners) fn({ ...state })
  }

  function applyCloudPayload(payload, { forceReplace = false } = {}) {
    if (payload.token) {
      state.token = payload.token
      writeStoredSession(payload.token, payload.account?.id || '')
    }
    if (payload.account) {
      state.account = payload.account
      state.env = payload.account.env || state.env
    }
    if (payload.save) {
      suppressSave = true
      try {
        applySave(payload.save, { forceReplace })
      } finally {
        suppressSave = false
      }
    }
    state.status = 'ready'
    state.syncState = 'saved'
    emit()
  }

  function buildSaveBody() {
    const local = collectLocalSave()
    const snap = shop.snapshot()
    return {
      nickname: local.nickname,
      verifiedToken: verifiedToken(),
      balance: snap.balance,
      nextAd: snap.nextAd,
      outfit: snap.outfit,
      owned: snap.owned,
      favorites: local.favorites,
      language,
    }
  }

  async function pushSaveNow() {
    clearTimeout(saveTimer)
    saveTimer = null
    if (suppressSave || !state.token || !state.dbReady) return
    state.syncState = 'saving'
    emit()
    try {
      await reqJson('save', {
        method: 'PUT',
        token: state.token,
        body: buildSaveBody(),
      })
      state.syncState = 'saved'
      emit()
    } catch (err) {
      if (err.status === 401) {
        // Session expired — re-provision guest cleanly
        state.token = ''
        writeStoredSession('', '')
        await ensureGuest()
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

  async function authWithCrazyGames(crazy, { linkCurrent = true } = {}) {
    if (!crazy?.user) return false
    const user = await crazy.user.getUser().catch(() => null)
    if (!user) return false
    const cgToken = await crazy.user.getUserToken()
    const res = await reqJson('auth/crazygames', {
      method: 'POST',
      token: state.token,
      body: {
        token: cgToken,
        linkCurrent,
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
      state.googleClientId = cfg.googleClientId || ''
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
            writeStoredSession('', '')
            await ensureGuest()
          } else {
            throw err
          }
        }
      } else {
        await ensureGuest()
      }

      // On CrazyGames, a signed-in CrazyGames account always takes highest priority.
      if (isCrazyGames()) {
        whenHostReady(({ crazy }) => {
          if (!crazy?.user) return
          state.cgAccountAvailable = Boolean(crazy.user.isUserAccountAvailable)
          emit()
          authWithCrazyGames(crazy).catch(() => {})
          crazy.user.addAuthListener?.((user) => {
            if (user) authWithCrazyGames(crazy).catch(() => {})
          })
        })
      }
    } catch {
      state.status = 'offline'
      emit()
    }
  }

  async function handleGoogleCredential(credential) {
    if (!credential) return
    const res = await reqJson('auth/google', {
      method: 'POST',
      token: state.token,
      body: {
        credential,
        save: buildSaveBody(),
      },
    })
    applyCloudPayload(res, { forceReplace: !res.upgraded })
    return res
  }

  async function mountGoogleButton(container, onError, onSuccess) {
    if (isCrazyGames() || !state.googleClientId || !container) return false
    try {
      const gsi = await loadGoogleGsi()
      if (gsiInitializedFor !== state.googleClientId) {
        gsi.initialize({
          client_id: state.googleClientId,
          callback: async (response) => {
            try {
              await handleGoogleCredential(response?.credential)
              onSuccess?.()
            } catch (err) {
              onError?.(err)
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        })
        gsiInitializedFor = state.googleClientId
      }
      container.replaceChildren()
      gsi.renderButton(container, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
        width: Math.min(320, Math.max(200, Math.round(container.clientWidth || 260))),
        locale: language === 'ru' ? 'ru' : 'en',
      })
      return true
    } catch {
      return false
    }
  }

  async function signInCrazyGames() {
    const crazy = adHost()?.crazy
    if (!crazy?.user) throw new Error('cg_unavailable')
    await crazy.user.showAuthPrompt()
    return authWithCrazyGames(crazy)
  }

  async function signOut() {
    if (isCrazyGames()) return
    const oldToken = state.token
    if (oldToken) {
      await reqJson('auth/logout', { method: 'POST', token: oldToken }).catch(() => {})
    }
    state.token = ''
    writeStoredSession('', '')
    // Create a clean fresh guest account
    const freshSave = {
      nickname: 'Player_01',
      verifiedToken: '',
      balance: 10,
      nextAd: 0,
      outfit: {},
      owned: [],
      favorites: [],
      language,
    }
    await ensureGuest(freshSave)
    sendName('Player_01', '')
  }

  async function createTransferCode() {
    if (!state.token) await ensureGuest()
    await pushSaveNow()
    return reqJson('auth/transfer/create', {
      method: 'POST',
      token: state.token,
    })
  }

  async function redeemTransferCode(code) {
    // Per CrazyGames rules, ask permission via the official Account Link Prompt before linking on CrazyGames.
    if (isCrazyGames()) {
      const crazy = adHost()?.crazy
      const cgUser = await crazy?.user?.getUser?.().catch(() => null)
      if (cgUser && crazy?.user?.showAccountLinkPrompt) {
        const promptRes = await crazy.user.showAccountLinkPrompt()
        if (promptRes?.response !== 'yes') {
          const err = new Error('cancelled')
          err.code = 'cancelled'
          throw err
        }
      }
    }
    const res = await reqJson('auth/transfer/redeem', {
      method: 'POST',
      token: state.token,
      body: { code },
    })
    applyCloudPayload(res, { forceReplace: true })
    return res
  }

  // Auto-sync wardrobe changes to PostgreSQL
  shop.onPersist(() => scheduleSave(550))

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

  return {
    init,
    scheduleSave,
    pushSaveNow,
    mountGoogleButton,
    signInCrazyGames,
    signOut,
    createTransferCode,
    redeemTransferCode,
    getState: () => ({ ...state }),
    watch(fn) {
      listeners.add(fn)
      fn({ ...state })
      return () => listeners.delete(fn)
    },
  }
}
