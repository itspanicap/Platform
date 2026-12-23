import * as T from 'three'
import { adTokens, bats, tokenPacks, winTokens } from '../../server/hunt-economy.js'
import { t, number } from '../i18n.js'
import { shop } from '../wardrobe.js'
import { toonSun } from '../shadows.js'
import { renderThumbnail } from '../portrait.js'
import { club } from './club.js'
import coinCat from './coin-cat.webp'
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
const glossInner = (content) =>
  `<span class="glossInner"><span class="glossSheen" aria-hidden="true"><i></i><i></i><i></i></span><span class="glossLabel">${content}</span></span>`
const closeButtonHtml = () =>
  `<button type="button" class="storeCloseBtn" aria-label="${t('Закрыть')}"><span class="storeCloseInner"><span class="storeCloseX" aria-hidden="true"></span></span></button>`

export function createBatStore(root, renderer) {
  // 1. HUD Wallet (Bat shop button) & Token balance bar with '+' button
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
      <span class="glossInner"><span class="glossSheen" aria-hidden="true"><i></i><i></i></span><span class="plusMark" aria-hidden="true">+</span></span>
    </button>`

  // 2. Bat Shop Modal (Throw a cookie inspired clean design)
  const batModal = document.createElement('div')
  batModal.id = 'batStoreModal'
  batModal.className = 'huntModal'
  batModal.setAttribute('aria-hidden', 'true')
  batModal.innerHTML = `
    <div class="huntModalBackdrop"></div>
    <section class="huntModalCard batStoreCard" role="dialog" aria-modal="true">
      <header class="storeHeader">
        <div class="storeHeaderLeft">
          <i class="club storeTitleIcon" aria-hidden="true"></i>
          <h2 class="storeTitle"></h2>
        </div>
        <div class="storeHeaderRight">
          <div class="storeBalancePill">
            ${tokenIcon}
            <strong class="storeTokenCount">0</strong>
            <button type="button" class="storePlusBtn" aria-label="${t('Купить жетоны')}">
              <span class="glossInner"><span class="glossSheen" aria-hidden="true"><i></i><i></i></span><span class="plusMark" aria-hidden="true">+</span></span>
            </button>
          </div>
          ${closeButtonHtml()}
        </div>
      </header>
      <div class="batGrid">${bats
        .map(
          ({ id }) => `
        <article class="batCard" data-bat="${id}">
          <h3 class="batName"></h3>
          <div class="batArt"></div>
          <button type="button" class="glossBtn batActionBtn" data-bat="${id}">
            ${glossInner('')}
          </button>
        </article>`,
        )
        .join('')}</div>
      <p class="storeNote"></p>
    </section>`

  // 3. Separate Token Shop Modal (stacks on top of Bat Shop or opens directly from HUD '+')
  const tokenModal = document.createElement('div')
  tokenModal.id = 'tokenStoreModal'
  tokenModal.className = 'huntModal'
  tokenModal.setAttribute('aria-hidden', 'true')
  tokenModal.innerHTML = `
    <div class="huntModalBackdrop"></div>
    <section class="huntModalCard tokenStoreCard" role="dialog" aria-modal="true">
      <header class="storeHeader">
        <div class="storeHeaderLeft">
          <i class="huntToken storeTitleIcon" aria-hidden="true"></i>
          <h2 class="storeTitle"></h2>
        </div>
        <div class="storeHeaderRight">
          <div class="storeBalancePill">
            ${tokenIcon}
            <strong class="storeTokenCount">0</strong>
          </div>
          <div class="storeBalancePill meowPill">
            ${meowIcon}
            <strong class="storeMeowCount">0</strong>
          </div>
          ${closeButtonHtml()}
        </div>
      </header>
      <div class="tokenGrid">
        <article class="tokenCard adCard" data-pack="ad">
          <h3 class="tokenName"></h3>
          <div class="tokenArt"><img src="${packArt.ad}" alt="" draggable="false"></div>
          <div class="tokenAmount">${tokenIcon}<span>+${adTokens}</span></div>
          <button type="button" class="glossBtn mode-ad tokenBuyBtn" data-pack="ad">
            ${glossInner('')}
          </button>
        </article>
        ${tokenPacks
          .map(
            (pack) => `
        <article class="tokenCard" data-pack="${pack.id}">
          ${pack.bonus ? `<span class="tokenBonus">${pack.bonus}</span>` : ''}
          <h3 class="tokenName"></h3>
          <div class="tokenArt"><img src="${packArt[pack.id]}" alt="" draggable="false"></div>
          <div class="tokenAmount">${tokenIcon}<span>+${number(pack.tokens)}</span></div>
          <button type="button" class="glossBtn tokenBuyBtn" data-pack="${pack.id}">
            ${glossInner('')}
          </button>
        </article>`,
          )
          .join('')}
      </div>
      <p class="storeNote"></p>
    </section>`

  // 4. Meow Coins Exchange Confirmation Modal (stacks smoothly on top of Token Shop, hub-style)
  const confirmModal = document.createElement('div')
  confirmModal.id = 'tokenConfirmModal'
  confirmModal.className = 'huntModal confirmModal'
  confirmModal.setAttribute('aria-hidden', 'true')
  confirmModal.innerHTML = `
    <div class="huntModalBackdrop"></div>
    <section class="confirmCard" role="dialog" aria-modal="true">
      <img class="tv-cat" src="${coinCat}" alt="" draggable="false">
      <h2></h2>
      <div class="prize">
        <img class="confirmPackImg" src="${packArt.stack}" alt="" draggable="false">
        <div><strong></strong><small></small></div>
      </div>
      <div class="confirmActions">
        <button type="button" class="confirmCancel"></button>
        <button type="button" class="confirmAccept"></button>
      </div>
    </section>`

  root.append(wallet, balance, batModal, tokenModal, confirmModal)

  const balanceValue = balance.querySelector('.huntBalanceValue')
  const hudAddBtn = balance.querySelector('.huntAddBtn')
  const batCloseBtn = batModal.querySelector('.storeCloseBtn')
  const batPlusBtn = batModal.querySelector('.storePlusBtn')
  const batCards = [...batModal.querySelectorAll('.batCard')]
  const tokenCloseBtn = tokenModal.querySelector('.storeCloseBtn')
  const tokenAdBtn = tokenModal.querySelector('.tokenBuyBtn[data-pack="ad"]')
  const confirmCancel = confirmModal.querySelector('.confirmCancel')
  const confirmAccept = confirmModal.querySelector('.confirmAccept')

  let loaded = false
  let batOpen = false
  let tokenOpen = false
  let confirmOpen = false
  let selectedPack = null
  let adTimer = null
  let hooks = { openAd: null, closeChat: null }

  function syncCanvasLock() {
    const anyOpen = batOpen || tokenOpen || confirmOpen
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
  setModalState(confirmModal, false)

  function updateAdButton() {
    clearTimeout(adTimer)
    adTimer = null
    const labelEl = tokenAdBtn.querySelector('.glossLabel')
    const seconds = shop.waitSeconds
    if (seconds > 0) {
      const mm = Math.floor(seconds / 60)
      const ss = String(seconds % 60).padStart(2, '0')
      labelEl.textContent = `${mm}:${ss}`
      tokenAdBtn.classList.add('mode-cooldown')
      tokenAdBtn.classList.remove('mode-ad')
      if (tokenOpen) adTimer = setTimeout(updateAdButton, 1000)
    } else {
      labelEl.textContent = t('Смотреть')
      tokenAdBtn.classList.add('mode-ad')
      tokenAdBtn.classList.remove('mode-cooldown')
    }
  }

  function updateConfirm() {
    if (!selectedPack) return
    confirmModal.querySelector('h2').textContent =
      t('Купить жетоны за') + ' ' + number(selectedPack.cost) + '\u00a0Meow\u00a0Coins?'
    confirmModal.querySelector('.confirmPackImg').src = packArt[selectedPack.id]
    confirmModal.querySelector('.prize strong').textContent =
      '+' + number(selectedPack.tokens) + ' ' + t('жетонов')
    confirmModal.querySelector('.prize small').textContent =
      number(shop.balance) + ' Meow Coins ' + t('на балансе')
    confirmCancel.textContent = t('Отмена')
    const missing = selectedPack.cost - shop.balance
    confirmAccept.innerHTML =
      missing > 0
        ? t('Не хватает') + ' ' + meowIcon + number(missing)
        : t('Купить') + ' ' + meowIcon + number(selectedPack.cost)
    confirmAccept.disabled = missing > 0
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
    batModal.querySelector('.storeNote').textContent =
      '+' + winTokens + ' ' + t('жетонов за победу') + ' · ' + t('Сила удара у всех бит одинаковая')

    batCards.forEach((card, i) => {
      const { id, name, price } = bats[i]
      const selected = bat === id
      const unlocked = owned.includes(id)
      const canBuy = !unlocked && tokens >= price
      card.classList.toggle('equipped', selected)
      card.querySelector('.batName').textContent = t(name)
      const btn = card.querySelector('.batActionBtn')
      const label = btn.querySelector('.glossLabel')
      btn.classList.remove('mode-buy', 'mode-poor', 'mode-equip', 'mode-equipped')
      if (selected) {
        btn.classList.add('mode-equipped')
        label.textContent = '✓ ' + t('Выбрана')
        btn.setAttribute('aria-pressed', 'true')
      } else if (unlocked) {
        btn.classList.add('mode-equip')
        label.textContent = t('Выбрать')
        btn.setAttribute('aria-pressed', 'false')
      } else if (canBuy) {
        btn.classList.add('mode-buy')
        label.innerHTML = tokenIcon + number(price)
        btn.setAttribute('aria-pressed', 'false')
      } else {
        btn.classList.add('mode-poor')
        label.innerHTML = tokenIcon + number(price)
        btn.setAttribute('aria-pressed', 'false')
      }
      btn.setAttribute(
        'aria-label',
        t(name) +
          ', ' +
          (unlocked ? label.textContent : t('Купить') + ' ' + price + ' ' + t('жетонов')),
      )
    })

    // Update Token Shop
    tokenModal.querySelector('.storeTitle').textContent = t('Магазин жетонов')
    tokenModal.querySelector('.storeTokenCount').textContent = number(tokens)
    tokenModal.querySelector('.storeMeowCount').textContent = number(shop.balance)
    tokenCloseBtn.setAttribute('aria-label', t('Закрыть'))
    tokenModal.querySelector('.storeNote').textContent =
      '+' + winTokens + ' ' + t('жетонов за победу')
    tokenModal.querySelector('.tokenCard[data-pack="ad"] .tokenName').textContent = t('За рекламу')
    tokenModal.querySelector('.tokenCard[data-pack="ad"] .tokenAmount span').textContent =
      '+' + number(adTokens)
    updateAdButton()

    for (const pack of tokenPacks) {
      const card = tokenModal.querySelector(`.tokenCard[data-pack="${pack.id}"]`)
      if (!card) continue
      card.querySelector('.tokenName').textContent = t(pack.name)
      card.querySelector('.tokenAmount span').textContent = '+' + number(pack.tokens)
      const btn = card.querySelector('.tokenBuyBtn')
      const affordable = shop.balance >= pack.cost
      btn.classList.toggle('mode-buy', affordable)
      btn.classList.toggle('mode-poor', !affordable)
      btn.querySelector('.glossLabel').innerHTML = meowIcon + number(pack.cost)
      btn.setAttribute(
        'aria-label',
        t(pack.name) + ', +' + pack.tokens + ' ' + t('жетонов') + ', ' + pack.cost + ' Meow Coins',
      )
    }

    if (confirmOpen) updateConfirm()
  }

  function openBats() {
    hooks.closeChat?.()
    batOpen = true
    setModalState(batModal, true)
    syncCanvasLock()
    update()
    batCloseBtn.focus({ preventScroll: true })
    if (!loaded) {
      loaded = true
      previews(renderer, batCards).catch(console.error)
    }
  }

  function closeBats() {
    if (!batOpen) return
    batOpen = false
    setModalState(batModal, false)
    syncCanvasLock()
    if (!tokenOpen && !confirmOpen) wallet.focus({ preventScroll: true })
  }

  function openTokens() {
    hooks.closeChat?.()
    tokenOpen = true
    setModalState(tokenModal, true)
    syncCanvasLock()
    update()
    tokenCloseBtn.focus({ preventScroll: true })
  }

  function closeTokens() {
    if (!tokenOpen) return
    tokenOpen = false
    clearTimeout(adTimer)
    adTimer = null
    setModalState(tokenModal, false)
    syncCanvasLock()
    if (batOpen) batCloseBtn.focus({ preventScroll: true })
    else hudAddBtn.focus({ preventScroll: true })
  }

  function openConfirm(pack) {
    selectedPack = pack
    confirmOpen = true
    updateConfirm()
    setModalState(confirmModal, true)
    syncCanvasLock()
    confirmCancel.focus({ preventScroll: true })
  }

  function closeConfirm() {
    if (!confirmOpen) return
    confirmOpen = false
    setModalState(confirmModal, false)
    syncCanvasLock()
    if (tokenOpen) tokenCloseBtn.focus({ preventScroll: true })
  }

  function closeAll() {
    confirmOpen = false
    tokenOpen = false
    batOpen = false
    clearTimeout(adTimer)
    adTimer = null
    setModalState(confirmModal, false)
    setModalState(tokenModal, false)
    setModalState(batModal, false)
    syncCanvasLock()
  }

  function handleEscape() {
    if (confirmOpen) {
      closeConfirm()
      return true
    }
    if (tokenOpen) {
      closeTokens()
      return true
    }
    if (batOpen) {
      closeBats()
      return true
    }
    return false
  }

  function focusTop() {
    if (confirmOpen) confirmCancel.focus({ preventScroll: true })
    else if (tokenOpen) tokenCloseBtn.focus({ preventScroll: true })
    else if (batOpen) batCloseBtn.focus({ preventScroll: true })
  }

  // Event wiring
  wallet.onclick = openBats
  hudAddBtn.onclick = openTokens
  batCloseBtn.onclick = closeBats
  batPlusBtn.onclick = openTokens
  tokenCloseBtn.onclick = closeTokens
  confirmCancel.onclick = closeConfirm

  batModal.querySelector('.huntModalBackdrop').onclick = closeBats
  tokenModal.querySelector('.huntModalBackdrop').onclick = closeTokens
  confirmModal.querySelector('.huntModalBackdrop').onclick = closeConfirm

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
      shop.selectBat(id)
    }
  }

  tokenAdBtn.onclick = () => {
    hooks.openAd?.()
  }

  for (const pack of tokenPacks) {
    const btn = tokenModal.querySelector(`.tokenBuyBtn[data-pack="${pack.id}"]`)
    if (btn) btn.onclick = () => openConfirm(pack)
  }

  confirmAccept.onclick = () => {
    if (!confirmOpen || !selectedPack || confirmAccept.disabled) return
    const packId = selectedPack.id
    closeConfirm()
    shop.exchangeMeow(packId)
  }

  shop.watch(update)
  document.addEventListener('visibilitychange', () => {
    if (tokenOpen && !document.hidden) updateAdButton()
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
      return batOpen || tokenOpen || confirmOpen
    },
    bind(nextHooks) {
      hooks = { ...hooks, ...nextHooks }
    },
  }
}
