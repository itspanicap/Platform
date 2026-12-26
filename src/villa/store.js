import { scrollPane } from '../scroll.js'
import * as T from 'three'
import { adTokens, bats, tokenPacks } from '../../server/hunt-economy.js'
import { t, number } from '../i18n.js'
import { shop } from '../wardrobe.js'
import { toonSun } from '../shadows.js'
import { renderThumbnail } from '../portrait.js'
import { club } from './club.js'
import tokensAdImg from './tokens-ad.webp'
import tokensPileImg from './tokens-pile.webp'
import tokensStackImg from './tokens-stack.webp'
import tokensChestImg from './tokens-chest.webp'
import './store.css'

const packArt = {
  ad: tokensAdImg,
  pile: tokensPileImg,
  stack: tokensStackImg,
  chest: tokensChestImg,
}

// Stamp the rendered silhouette once at thumbnail resolution. This keeps
// the same round ink contour as the action icons at any display size.
function outlined(image) {
  const canvas = document.createElement('canvas')
  const r = 6
  canvas.width = canvas.height = image.width + 2 * r
  const ctx = canvas.getContext('2d')
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12
    ctx.drawImage(image, r + Math.cos(a) * r, r + Math.sin(a) * r)
  }
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = '#110e21'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.globalCompositeOperation = 'source-over'
  ctx.drawImage(image, r, r)
  return canvas
}

async function previews(renderer, cards) {
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10)
  camera.position.z = 4
  const studio = new T.Scene()
  studio.add(toonSun())
  const target = new T.WebGLRenderTarget(256, 256, { samples: 4, colorSpace: T.SRGBColorSpace })
  try {
    for (const card of cards) {
      const model = club(card.dataset.bat)
      model.rotation.set(0.16, -0.23, -0.79, 'ZXY')
      model.position.set(-0.51, -0.51, 0)
      studio.add(model)
      const canvas = await renderThumbnail(renderer, studio, camera, target)
      card.querySelector('.batArt').replaceChildren(outlined(canvas))
      studio.remove(model)
    }
  } finally {
    target.dispose()
  }
}

const tokenIcon = '<i class="huntToken" aria-hidden="true"></i>'
const meowIcon = '<i class="meowCoin" aria-hidden="true"></i>'

const plusSvg = `<svg class="svgIcon plusSvg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.2v13.6M5.2 12h13.6" fill="none" stroke="#08090c" stroke-width="9.4" stroke-linecap="round"/><path d="M12 5.2v13.6M5.2 12h13.6" fill="none" stroke="#ffffff" stroke-width="3.8" stroke-linecap="round"/></svg>`

const closeSvg = `<svg class="svgIcon closeSvg" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="#08090c" stroke-width="7.8" stroke-linecap="round"/><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/></svg>`

const checkSvg = `<svg class="svgIcon checkSvg" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.8 12.6l4.8 4.8L19.4 7.2" fill="none" stroke="#08090c" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.8 12.6l4.8 4.8L19.4 7.2" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`

const playSvg = `<svg class="svgIcon playSvg" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.8 5.2Q6.8 2.4 9.5 3.9L19.6 9.8Q22.2 11.3 22.2 12Q22.2 12.7 19.6 14.2L9.5 20.1Q6.8 21.6 6.8 18.8Z" fill="#08090c" stroke="#08090c" stroke-width="4.8" stroke-linejoin="round"/><path d="M6.8 5.2Q6.8 2.4 9.5 3.9L19.6 9.8Q22.2 11.3 22.2 12Q22.2 12.7 19.6 14.2L9.5 20.1Q6.8 21.6 6.8 18.8Z" fill="#ffffff"/></svg>`

function bindPressFeedback(btn) {
  const release = () => btn.classList.remove('pressed')
  btn.addEventListener('pointerdown', (e) => {
    if (e.button === 0 && !btn.disabled && !btn.classList.contains('mode-equipped')) {
      btn.classList.add('pressed')
    }
  })
  btn.addEventListener('pointerup', release)
  btn.addEventListener('pointercancel', release)
  btn.addEventListener('pointerleave', release)
}

const glossInner = (content) =>
  `<span class="glossInner"><span class="glossSheen" aria-hidden="true"><i></i><i></i><i></i></span><span class="glossLabel">${content}</span></span>`

const closeButtonHtml = () =>
  `<button type="button" class="storeCloseBtn" aria-label="${t('Закрыть')}"><span class="storeCloseInner">${closeSvg}</span></button>`

export function createBatStore(root, renderer) {
  // 1. HUD Bat Shop button & Token balance pill with round blue '+' button
  const wallet = document.createElement('button')
  wallet.type = 'button'
  wallet.className = 'huntWallet'
  wallet.innerHTML = '<i class="club"></i><span></span>'

  const balance = document.createElement('div')
  balance.className = 'huntBalance'
  balance.innerHTML = `
    ${tokenIcon}
    <b class="huntBalanceValue">0</b>
    <button type="button" class="huntAddBtn" aria-label="${t('Купить жетоны')}">
      <span class="glossInner"><span class="glossSheen" aria-hidden="true"><i></i><i></i></span>${plusSvg}</span>
    </button>`

  // 2. Bat Shop Modal (game window — mutually exclusive with Token Shop)
  const batModal = document.createElement('div')
  batModal.id = 'batStoreModal'
  batModal.className = 'huntModal'
  batModal.setAttribute('aria-hidden', 'true')
  batModal.innerHTML = `
    <div class="huntModalBackdrop"></div>
    <div class="huntModalCard batStoreCard" role="dialog" aria-modal="true">
      <div class="storeHeader">
        <div class="storeHeaderLeft">
          <i class="club storeTitleIcon" aria-hidden="true"></i>
          <h2 class="storeTitle"></h2>
        </div>
        <div class="storeHeaderRight">
          <div class="storeBalancePill">
            ${tokenIcon}
            <strong class="storeTokenCount">0</strong>
            <button type="button" class="storePlusBtn" aria-label="${t('Купить жетоны')}">
              <span class="glossInner"><span class="glossSheen" aria-hidden="true"><i></i><i></i></span>${plusSvg}</span>
            </button>
          </div>
          ${closeButtonHtml()}
        </div>
      </div>
      <div class="batGrid">${bats
        .map(
          ({ id }) => `
        <div class="batItem" data-bat="${id}">
          <div class="batName"></div>
          <div class="batArt"></div>
          <button type="button" class="glossBtn batActionBtn" data-bat="${id}">
            ${glossInner('')}
          </button>
        </div>`,
        )
        .join('')}</div>
    </div>`

  // 3. Token Shop Modal (separate game window — never stacked over Bat Shop)
  const tokenModal = document.createElement('div')
  tokenModal.id = 'tokenStoreModal'
  tokenModal.className = 'huntModal'
  tokenModal.setAttribute('aria-hidden', 'true')
  tokenModal.innerHTML = `
    <div class="huntModalBackdrop"></div>
    <div class="huntModalCard tokenStoreCard" role="dialog" aria-modal="true">
      <div class="storeHeader">
        <div class="storeHeaderLeft">
          <i class="huntToken storeTitleIcon" aria-hidden="true"></i>
          <h2 class="storeTitle"></h2>
        </div>
        <div class="storeHeaderRight">
          <div class="storeBalancePill">
            ${tokenIcon}
            <strong class="storeTokenCount">0</strong>
          </div>
          ${closeButtonHtml()}
        </div>
      </div>
      <div class="tokenGrid">
        <div class="tokenItem adCard" data-pack="ad">
          <div class="tokenCardBody">
            <div class="tokenName"></div>
            <div class="tokenArt"><img src="${packArt.ad}" alt="" draggable="false"></div>
            <div class="tokenAmount">${tokenIcon}<span>+${adTokens}</span></div>
            <button type="button" class="glossBtn mode-ad tokenBuyBtn" data-pack="ad">
              ${glossInner('')}
            </button>
          </div>
        </div>
        ${tokenPacks
          .map(
            (pack) => `
        <div class="tokenItem" data-pack="${pack.id}">
          ${pack.bonus ? `<span class="tokenBonus">${pack.bonus}</span>` : ''}
          <div class="tokenCardBody">
            <div class="tokenName"></div>
            <div class="tokenArt"><img src="${packArt[pack.id]}" alt="" draggable="false"></div>
            <div class="tokenAmount">${tokenIcon}<span>+${number(pack.tokens)}</span></div>
            <button type="button" class="glossBtn mode-buy tokenBuyBtn" data-pack="${pack.id}">
              ${glossInner('')}
            </button>
          </div>
        </div>`,
          )
          .join('')}
      </div>
    </div>`

  root.append(wallet, balance, batModal, tokenModal)
  const resetScroll = scrollPane(batModal.querySelector('.batGrid'))

  const balanceValue = balance.querySelector('.huntBalanceValue')
  const hudAddBtn = balance.querySelector('.huntAddBtn')
  const batCloseBtn = batModal.querySelector('.storeCloseBtn')
  const batPlusBtn = batModal.querySelector('.storePlusBtn')
  const batCards = [...batModal.querySelectorAll('.batItem')]
  const tokenCloseBtn = tokenModal.querySelector('.storeCloseBtn')
  const tokenAdBtn = tokenModal.querySelector('.tokenBuyBtn[data-pack="ad"]')

  let loaded = false
  let activeModal = null // null | 'bats' | 'tokens'
  let adTimer = null
  let hooks = { openAd: null, openExchange: null, selectBat: null, claimWin: null, closeChat: null }

  function syncCanvasLock() {
    const anyOpen = activeModal !== null
    const world = document.querySelector('#world')
    if (world) world.inert = anyOpen
    if (anyOpen) {
      document.querySelector('#world canvas')?.dispatchEvent(new Event('suspendinput'))
    }
  }

  function setModalState(el, visible) {
    el.classList.toggle('visible', visible)
    el.setAttribute('aria-hidden', String(!visible))
    el.inert = !visible
  }
  setModalState(batModal, false)
  setModalState(tokenModal, false)

  function updateAdButton() {
    clearTimeout(adTimer)
    adTimer = null
    const labelEl = tokenAdBtn.querySelector('.glossLabel')
    const seconds = shop.waitSeconds
    tokenAdBtn.disabled = seconds > 0
    if (seconds > 0) {
      const mm = Math.floor(seconds / 60)
      const ss = String(seconds % 60).padStart(2, '0')
      labelEl.textContent = `${mm}:${ss}`
      tokenAdBtn.classList.add('mode-cooldown')
      tokenAdBtn.classList.remove('mode-ad')
      if (activeModal === 'tokens') adTimer = setTimeout(updateAdButton, 1000)
    } else {
      labelEl.innerHTML = playSvg + '<span>' + t('Смотреть') + '</span>'
      tokenAdBtn.classList.add('mode-ad')
      tokenAdBtn.classList.remove('mode-cooldown')
    }
  }

  function update() {
    const { tokens, owned, bat } = shop.hunt
    balanceValue.textContent = number(tokens)
    wallet.querySelector('span').textContent = t('Биты')
    wallet.title = t('Магазин бит')
    balance.title = number(tokens) + ' ' + t('жетонов')
    hudAddBtn.setAttribute('aria-label', t('Купить жетоны'))

    // Update Bat Shop
    batModal.querySelector('.storeTitle').textContent = t('Магазин бит')
    batModal.querySelector('.storeTokenCount').textContent = number(tokens)
    batCloseBtn.setAttribute('aria-label', t('Закрыть'))
    batPlusBtn.setAttribute('aria-label', t('Купить жетоны'))

    batCards.forEach((card, i) => {
      const { id, name, price } = bats[i]
      const selected = bat === id
      const unlocked = owned.includes(id)
      const canBuy = !unlocked && tokens >= price
      card.classList.toggle('equipped', selected)
      card.querySelector('.batName').textContent = t(name)
      const btn = card.querySelector('.batActionBtn')
      const label = btn.querySelector('.glossLabel')
      btn.classList.remove('mode-buy', 'mode-equip', 'mode-equipped', 'is-muted')
      if (selected) {
        btn.classList.add('mode-equipped')
        label.innerHTML = checkSvg + '<span>' + t('Выбрана') + '</span>'
        btn.setAttribute('aria-pressed', 'true')
      } else if (unlocked) {
        btn.classList.add('mode-equip')
        label.textContent = t('Выбрать')
        btn.setAttribute('aria-pressed', 'false')
      } else {
        btn.classList.add('mode-buy')
        btn.classList.toggle('is-muted', !canBuy)
        label.innerHTML = tokenIcon + '<span>' + number(price) + '</span>'
        btn.setAttribute('aria-pressed', 'false')
      }
      btn.setAttribute(
        'aria-label',
        t(name) +
          ', ' +
          (unlocked
            ? selected
              ? t('Выбрана')
              : t('Выбрать')
            : t('Купить') + ' ' + price + ' ' + t('жетонов')),
      )
    })

    // Update Token Shop
    tokenModal.querySelector('.storeTitle').textContent = t('Магазин жетонов')
    tokenModal.querySelector('.storeTokenCount').textContent = number(tokens)
    tokenCloseBtn.setAttribute('aria-label', t('Закрыть'))
    tokenModal.querySelector('.tokenItem[data-pack="ad"] .tokenName').textContent = t('За рекламу')
    tokenModal.querySelector('.tokenItem[data-pack="ad"] .tokenAmount span').textContent =
      '+' + number(adTokens)
    updateAdButton()

    for (const pack of tokenPacks) {
      const card = tokenModal.querySelector(`.tokenItem[data-pack="${pack.id}"]`)
      if (!card) continue
      card.querySelector('.tokenName').textContent = t(pack.name)
      card.querySelector('.tokenAmount span').textContent = '+' + number(pack.tokens)
      const btn = card.querySelector('.tokenBuyBtn')
      btn.querySelector('.glossLabel').innerHTML = meowIcon + '<span>' + number(pack.cost) + '</span>'
      btn.setAttribute(
        'aria-label',
        t(pack.name) + ', +' + pack.tokens + ' ' + t('жетонов') + ', ' + pack.cost + ' Meow Coins',
      )
    }
  }

  function showModal(next) {
    if (next) hooks.closeChat?.()
    const prev = activeModal
    resetScroll()
    activeModal = next
    setModalState(batModal, next === 'bats')
    setModalState(tokenModal, next === 'tokens')
    if (next !== 'tokens') {
      clearTimeout(adTimer)
      adTimer = null
    }
    syncCanvasLock()
    if (next) {
      update()
      if (next === 'bats') {
        batCloseBtn.focus({ preventScroll: true })
        if (!loaded) {
          loaded = true
          previews(renderer, batCards).catch(console.error)
        }
      } else if (next === 'tokens') {
        tokenCloseBtn.focus({ preventScroll: true })
      }
    } else if (prev === 'bats') {
      wallet.focus({ preventScroll: true })
    } else if (prev === 'tokens') {
      hudAddBtn.focus({ preventScroll: true })
    }
  }

  function openBats() {
    showModal('bats')
  }

  function openTokens() {
    showModal('tokens')
  }

  function closeAll() {
    if (activeModal === null) return
    activeModal = null
    clearTimeout(adTimer)
    adTimer = null
    setModalState(batModal, false)
    setModalState(tokenModal, false)
    syncCanvasLock()
  }

  function handleEscape() {
    if (activeModal === null) return false
    showModal(null)
    return true
  }

  function focusTop() {
    if (activeModal === 'tokens') tokenCloseBtn.focus({ preventScroll: true })
    else if (activeModal === 'bats') batCloseBtn.focus({ preventScroll: true })
  }

  // Event wiring & tactile press feedback (works reliably on both touch and desktop)
  for (const btn of [
    wallet,
    hudAddBtn,
    batCloseBtn,
    batPlusBtn,
    tokenCloseBtn,
    ...batModal.querySelectorAll('.batActionBtn'),
    ...tokenModal.querySelectorAll('.tokenBuyBtn'),
  ]) {
    bindPressFeedback(btn)
  }

  wallet.onclick = openBats
  hudAddBtn.onclick = openTokens
  batCloseBtn.onclick = () => showModal(null)
  batPlusBtn.onclick = openTokens
  tokenCloseBtn.onclick = () => showModal(null)

  batModal.querySelector('.huntModalBackdrop').onclick = () => showModal(null)
  tokenModal.querySelector('.huntModalBackdrop').onclick = () => showModal(null)

  for (const card of batCards) {
    const id = card.dataset.bat
    const btn = card.querySelector('.batActionBtn')
    btn.onclick = () => {
      const batDef = bats.find((b) => b.id === id)
      if (!batDef) return
      const unlocked = shop.hunt.owned.includes(id)
      if (!unlocked && shop.hunt.tokens < batDef.price) {
        openTokens()
        return
      }
      if (hooks.selectBat) hooks.selectBat(id)
      else shop.selectBat(id)
    }
  }

  tokenAdBtn.onclick = () => {
    hooks.openAd?.()
  }

  for (const pack of tokenPacks) {
    const btn = tokenModal.querySelector(`.tokenBuyBtn[data-pack="${pack.id}"]`)
    if (btn) btn.onclick = () => hooks.openExchange?.(pack, packArt[pack.id])
  }

  shop.watch(update)
  document.addEventListener('visibilitychange', () => {
    if (activeModal === 'tokens' && !document.hidden) updateAdButton()
  })

  return {
    wallet,
    update,
    openBats,
    openTokens,
    closeAll,
    handleEscape,
    focusTop,
    get isOpen() {
      return activeModal !== null
    },
    bind(nextHooks) {
      hooks = { ...hooks, ...nextHooks }
    },
    claimWin(round) {
      if (hooks.claimWin) {
        hooks.claimWin(round)
        return true
      }
      return shop.winHunt()
    },
  }
}
