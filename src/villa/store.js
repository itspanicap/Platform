import * as T from 'three'
import { adTokens, bats, exchange, winTokens } from '../../server/hunt-economy.js'
import { t, number } from '../i18n.js'
import { shop } from '../wardrobe.js'
import { toonSun } from '../shadows.js'
import { renderThumbnail } from '../portrait.js'
import { club } from './club.js'
import coinCat from './coin-cat.webp'
import './store.css'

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
      card.prepend(outlined(canvas))
      studio.remove(model)
    }
  } finally {
    target.dispose()
  }
}

const token = '<i class="huntToken" aria-hidden="true"></i>'
export function createBatStore(root, renderer) {
  const wallet = document.createElement('button')
  wallet.className = 'huntWallet'
  wallet.innerHTML = '<i class="club"></i><span></span>'
  const balance = document.createElement('div')
  balance.className = 'huntBalance'
  balance.innerHTML = token + '<b></b>'
  root.append(wallet, balance)
  const panel = document.createElement('section')
  panel.id = 'batStore'
  panel.hidden = true
  panel.innerHTML = `
    <div class="batContent">
    <header><h2></h2><strong>${token}<span></span></strong><button>×</button></header>
    <p></p>
    <div class="batCards">${bats
      .map(({ id }) => `<button data-bat="${id}"><b></b><span></span></button>`)
      .join('')}</div>
    <div class="batGoal" role="status"></div>
    <footer><button></button><button></button></footer>
    </div>
    <div class="batConfirm" hidden>
      <img class="tv-cat" src="${coinCat}" alt="">
      <h2></h2>
      <div class="prize"><i></i><div><strong></strong><small></small></div></div>
      <div class="reward-actions"><button></button><button></button></div>
    </div>`
  document.querySelector('#profile dialog').append(panel)
  const [content, confirm] = panel.children
  const [header, hint, grid, goal, footer] = content.children
  const [ad, exchangeButton] = footer.children
  const [cancel, accept] = confirm.querySelectorAll('button')
  const cards = [...grid.children]
  let loaded = false,
    online = false
  function update() {
    const { tokens, owned, bat } = shop.hunt
    balance.lastChild.textContent = number(tokens)
    wallet.querySelector('span').textContent = t('Биты')
    wallet.title = t('Магазин бит')
    balance.title = number(tokens) + ' ' + t('жетонов')
    if (panel.hidden) return
    header.firstChild.textContent = t('Магазин бит')
    header.querySelector('span').textContent = number(tokens)
    header.lastChild.setAttribute('aria-label', t('Закрыть'))
    hint.textContent =
      '+' + winTokens + ' ' + t('жетонов за победу') + ' · ' + t('Сила удара у всех бит одинаковая')
    cards.forEach((card, i) => {
      const { id, name, price } = bats[i]
      const selected = bat === id
      const unlocked = owned.includes(id)
      card.querySelector('b').textContent = t(name)
      card.ariaPressed = selected
      card.disabled = selected || (!unlocked && price > tokens)
      card.lastChild.innerHTML = unlocked
        ? selected
          ? '✓ ' + t('Выбрана')
          : t('Выбрать')
        : token + number(price)
      card.setAttribute('aria-label', t(name) + ', ' + (unlocked ? card.lastChild.textContent : t('Купить') + ' ' + price + ' ' + t('жетонов')))
    })
    const next = bats.find(({ id }) => !owned.includes(id))
    goal.textContent = !next
      ? t('Все биты собраны!')
      : (tokens >= next.price ? t('Можно купить') : t('Копишь на')) +
        ' «' +
        t(next.name) +
        '» · ' +
        number(tokens) +
        ' / ' +
        next.price
    ad.innerHTML = `<i class="batTV"></i>${t('Реклама')} +${adTokens}${token}`
    exchangeButton.innerHTML = `<i></i>${exchange.cost} Meow Coins → ${exchange.tokens}${token}`
    ad.disabled = !online
    exchangeButton.disabled = !online
    footer.hidden = !next
    if (!online && next) goal.textContent += ' · ' + t('Реклама и обмен доступны в сети')
    confirm.querySelector('h2').textContent = t('Купить жетоны за') + ' ' + exchange.cost + ' Meow Coins?'
    confirm.querySelector('strong').textContent = '+' + exchange.tokens + ' ' + t('жетонов')
    confirm.querySelector('small').textContent = number(shop.balance) + ' Meow Coins ' + t('на балансе')
    cancel.textContent = t('Отмена')
    const missing = exchange.cost - shop.balance
    accept.innerHTML = missing > 0
      ? t('Не хватает') + ' <i></i>' + missing
      : t('Купить') + ' <i></i>' + exchange.cost
    accept.disabled = exchangeButton.disabled || missing > 0 || !next
  }
  shop.watch(update)
  for (const card of cards) card.onclick = () => shop.selectBat(card.dataset.bat)
  function confirming(value) {
    content.hidden = value
    confirm.hidden = !value
    panel.parentElement.setAttribute('aria-label', value ? confirm.querySelector('h2').textContent : t('Магазин бит'))
    if (value) cancel.focus()
    else exchangeButton.focus()
  }
  confirm.onkeydown = (event) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    confirming(false)
  }
  exchangeButton.onclick = () => confirming(true)
  cancel.onclick = () => confirming(false)
  accept.onclick = () => {
    if (confirm.hidden || accept.disabled) return
    confirming(false)
    shop.exchangeMeow()
  }
  return {
    wallet,
    update,
    show(connected, close, watch) {
      online = connected
      panel.hidden = false
      ad.onclick = watch
      header.lastChild.onclick = close
      confirming(false)
      update()
      header.lastChild.focus()
      if (!loaded) {
        loaded = true
        previews(renderer, cards).catch(console.error)
      }
    },
  }
}
