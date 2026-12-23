import { adTokens } from '../server/hunt-economy.js'
import { local as localStorage, session as sessionStorage } from './storage.js'
import { setupSocial, lastSeen } from './social.js'
import { bindLanguage, language, t, number } from './i18n.js'
import { initChat, closeChat } from './chat.js'
import { menuSounds } from './menu-sound.js'
import { ads, standalone } from './ads.js'
import { platform } from './platform.js'
import {
  variants,
  variantCard,
  colors,
  shop,
  adCoins,
} from './wardrobe.js'
import { scrollPane } from './scroll.js'
import '@fontsource-variable/nunito'
import { setupDisplay, watchEditor } from './display'
import {
  SERVER_URL,
  catBadge,
  isVerified,
  onDisconnect,
  onlineLabels,
  refreshSessionText,
  sendName,
  validateName,
} from './net.js'
import { createAccountClient } from './account.js'
const $ = (s) => document.querySelector(s)
{
  const url = new URL(location.href)
  if (url.searchParams.has('v')) {
    url.searchParams.delete('v')
    history.replaceState(
      history.state,
      '',
      url.pathname + url.search + url.hash,
    )
  }
}
const paths = {
  gear: 'M9.6 3.8Q9.9 1 12 1T14.4 3.8Q14.7 5.4 16.1 4.5Q18.4 2.7 20 4.3T19.5 7.9Q18.6 9.3 20.2 9.6Q23 9.9 23 12T20.2 14.4Q18.6 14.7 19.5 16.1Q21.3 18.4 19.7 20T16.1 19.5Q14.7 18.6 14.4 20.2Q14.1 23 12 23T9.6 20.2Q9.3 18.6 7.9 19.5Q5.6 21.3 4 19.7T4.5 16.1Q5.4 14.7 3.8 14.4Q1 14.1 1 12T3.8 9.6Q5.4 9.3 4.5 7.9Q2.7 5.6 4.3 4T7.9 4.5Q9.3 5.4 9.6 3.8Z M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
  games:
    'M7 4.5Q12 3.6 17 4.5C20 5 21.4 7.7 22.5 15.4C23.2 20.8 19.7 21.8 16.9 18.4L15.6 17H8.4L7.1 18.4C4.3 21.8.8 20.8 1.5 15.4C2.6 7.7 4 5 7 4.5ZM5 10a1 1 0 0 0 0 2h1v1a1 1 0 0 0 2 0v-1h1a1 1 0 0 0 0-2H8V9a1 1 0 0 0-2 0v1Zm9 2a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 0 0-2.6 0m3-3a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 0 0-2.6 0',
  heart:
    'M12 6C6.4.1-.8 6.1 2.9 13.2 4.4 16.2 9.8 20.6 12 20.6S19.6 16.2 21.1 13.2C24.8 6.1 17.6.1 12 6Z',
  friends:
    'M9 3.8a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 1 0 0-7.4ZM2.4 19.5c0-3.5 3-5.6 6.6-5.6s6.6 2.1 6.6 5.6c0 1-.8 1.7-1.8 1.7H4.2c-1 0-1.8-.7-1.8-1.7ZM16.8 5.8a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 1 0 0-5.6ZM16.2 13.7c.4-.1.9-.2 1.4-.2 2.9 0 5 1.7 5 4.5 0 .9-.7 1.5-1.6 1.5h-3.6c.2-.5.3-1.1.3-1.7 0-1.7-.6-3.1-1.5-4.1Z',
  sound:
    'M6 8Q1.7 7.7 2 12T6 16L10 19Q13 21 13 17V7Q13 3 10 5ZM16 9Q18.7 12 16 15M19.5 6Q25 12 19.5 18',
  mute: 'M6 8Q1.7 7.7 2 12T6 16L10 19Q13 21 13 17V7Q13 3 10 5ZM17 10L21 14M17 14L21 10',
  hanger:
    'M9.5 6.4C9.5 2.6 15 2.8 14.6 6.5 14.4 8.6 12 8.2 12 10.5V11M12 11L3.6 16C1 17.6 1.7 20 4.7 20H19.3C22.3 20 23 17.6 20.4 16Z',
  edit: 'M3 15L13.4 4.6l6 6L9 21l-5.2 1A1.5 1.5 0 0 1 2 20.2ZM14.8 3.2l1-1q2.1-2.1 4.3 0l1.7 1.7q2.1 2.2 0 4.3l-1 1Z',
  cross: 'M6 6l12 12M6 18 18 6',
  back: 'M20 12H4m7-7-6 6q-1 1 0 2l6 6',
  backpack:
    'M9 5V4a3 2 0 0 1 6 0v1M4 19v-8a8 6 0 0 1 16 0v8q0 3-3 3H7q-3 0-3-3ZM8 21v-5q0-2 2-2h4q2 0 2 2v5M11 9h2',
  hair: 'M4 19 2 12l3 1Q4 8 2 7q4 0 6 1L7 3l5 3q2-3 7-4l-2 5 5-1-3 5 3 1-3 7-3-6q-2 4-7 6l1-5Z',
  face: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8.5 11v2m7-2v2M6.5 8l3-1m5 0 3 1',
  glasses:
    'M2 11l2-5h2m16 5-2-5h-2M2 11q4-2 8 0v3a4 4 0 0 1-8 0Zm12 0q4-2 8 0v3a4 4 0 0 1-8 0Zm-4 1q2-2 4 0',
  pants: 'M6 3h12l2 18h-6l-2-10-2 10H4ZM6 7h12',
  colors:
    'M12 3a9 9 0 1 0 0 18q3 0 2-3c-1-3 1-4 4-4q4 0 3-4a9 9 0 0 0-9-7ZM7 12h.1M10 8h.1M15 8h.1',
  shirt:
    'M9 4q3 5 6 0l6 3q2 1 0 4l-1 2-3-1v7q0 2-2 2H9q-2 0-2-2v-7l-3 1-1-2Q1 8 3 7Z',
  play: 'M6 5Q6 1 10 3L21 10Q24 12 21 14L10 21Q6 23 6 19Z',
}
const icon = (k) =>
  `<svg class="${k}" aria-hidden="true" viewBox="0 0 24 24"><path fill-rule="evenodd" d="${paths[k]}"/></svg>`
document
  .querySelectorAll('[data-icon]')
  .forEach((b) => b.insertAdjacentHTML('afterbegin', icon(b.dataset.icon)))
const setLanguage = bindLanguage($('#app'))
setupDisplay()
initChat()
const uiAudio = menuSounds()
document.addEventListener('contextmenu', (e) => {
  if (e.target.closest('#app img, #reward, #shelf, .cover, .coins'))
    e.preventDefault()
})
document.querySelectorAll('#app button').forEach((button) => {
  button.tabIndex = -1
})
document.addEventListener('keydown', (event) => {
  if (event.key !== ' ' && event.key !== 'Enter') return
  if (event.target.closest('#app button')) event.preventDefault()
})
document.addEventListener('dragstart', (e) => {
  if (!e.target.closest('input')) e.preventDefault()
})
$('#mute').innerHTML = icon('sound') + icon('mute')
const games = [
  ['Lake Park', 'lake.png', 'lake'],
  ['Prop Hunt', 'hunt-simple.webp', 'hunt'],
  ['Throw Treats', 'treats.jpg', 'treats'],
]
const currentGame = () => {
  const g = new URLSearchParams(location.search).get('game')
  return g === 'hunt' || g === 'treats' ? g : 'lake'
}
const gameKeyFromName = (name) =>
  name === 'Prop Hunt' ? 'hunt' : name === 'Throw Treats' ? 'treats' : 'lake'
function startGame() {
  if (moduleGame.store) {
    moduleGame.store.bind({
      openAd: () => showPanel('huntReward'),
      openExchange: (pack, art) => {
        pendingExchange = { pack, art }
        showPanel('huntExchange')
      },
      selectBat: (id) => {
        if (account?.getState().dbReady) {
          account.selectHuntBat(id).catch(() => {})
        } else {
          shop.selectBat(id)
        }
      },
      claimWin: (round) => {
        if (account?.getState().dbReady) {
          account.claimHuntWin(round).catch(() => {})
        } else {
          shop.winHunt()
        }
      },
      closeChat,
    })
    moduleGame.store.update()
  }
  return moduleGame.setPlaying(true, {
    silentConnect: true,
  })
}
const liked = new Set(JSON.parse(localStorage.getItem('deck-stars') || '[]'))
const catalog = $('#catalog'),
  grid = $('#grid'),
  lobby = $('#lobby'),
  game = $('#game')

const resetCatalog = scrollPane(catalog)
const closet = $('#closet')
const resetCloset = scrollPane(closet)
const resetFriends = scrollPane($('#friendsView'))
const resetAccountBody = scrollPane($('.account-body'))
grid.addEventListener('contextmenu', (event) => event.preventDefault())
let onlineTimer
function refreshOnlineCounts() {
  const badges = grid.querySelectorAll('article small')
  if (!badges.length) return
  onlineLabels()
    .catch(() => [t('Нет связи'), t('Нет связи'), t('Нет связи')])
    .then((labels) => {
      for (const el of badges) el.textContent = labels[el.closest('article').dataset.idx]
    })
}
function flipReorder(container, orderedNodes) {
  if (
    orderedNodes.length === container.children.length &&
    orderedNodes.every((el, idx) => container.children[idx] === el)
  ) {
    return
  }
  const before = new Map()
  for (const el of orderedNodes) {
    el.style.animation = 'none'
    before.set(el, el.getBoundingClientRect())
  }
  for (let i = 0; i < orderedNodes.length; i++) {
    const el = orderedNodes[i]
    if (container.children[i] !== el) {
      container.insertBefore(el, container.children[i] || null)
    }
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (const el of orderedNodes) {
    const a = before.get(el)
    const b = el.getBoundingClientRect()
    const dx = a.left - b.left
    const dy = a.top - b.top
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
      el.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)` },
          { transform: 'none' },
        ],
        { duration: 360, easing: 'cubic-bezier(0.18, 0.83, 0.22, 1)' },
      )
    }
  }
}
function flipBoxToggle(el, apply) {
  const before = el.getBoundingClientRect()
  apply()
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const after = el.getBoundingClientRect()
  if (!before.width || !after.width) return
  const dx = before.left - after.left
  const dy = before.top - after.top
  const sx = before.width / after.width
  const sy = before.height / after.height
  if (
    Math.abs(dx) > 1 ||
    Math.abs(dy) > 1 ||
    Math.abs(sx - 1) > 0.02 ||
    Math.abs(sy - 1) > 0.02
  ) {
    el.animate(
      [
        {
          transformOrigin: 'top left',
          transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
        },
        { transformOrigin: 'top left', transform: 'none' },
      ],
      { duration: 280, easing: 'cubic-bezier(0.18, 0.83, 0.22, 1)' },
    )
  }
}
function reorderGames() {
  const cards = [...grid.children]
  cards.sort((a, b) => {
    const ia = Number(a.dataset.idx)
    const ib = Number(b.dataset.idx)
    return Number(liked.has(ib)) - Number(liked.has(ia)) || ia - ib
  })
  for (const card of cards) {
    const i = Number(card.dataset.idx)
    card.classList.toggle('pinned', liked.has(i))
    card.lastChild.ariaPressed = liked.has(i)
  }
  flipReorder(grid, cards)
}
function render() {
  resetCatalog()
  $('#all').ariaPressed = route !== 'friends'
  $('#friendsBtn').ariaPressed = route === 'friends'
  $('nav').classList.toggle('friends', route === 'friends')
  $('h1').textContent = t('Все игры')
  $('h1').dataset.count = games.length
  if (grid.children.length === games.length) {
    reorderGames()
    return
  }
  grid.replaceChildren()
  const order = games
    .map((_, i) => i)
    .sort((a, b) => Number(liked.has(b)) - Number(liked.has(a)) || a - b)
  order.forEach((i) => {
    const [title, cover] = games[i]
    const card = document.createElement('article')
    card.dataset.idx = String(i)
    card.classList.toggle('pinned', liked.has(i))
    card.style.setProperty('--delay', grid.childElementCount * 55 + 'ms')
    card.innerHTML = `<button tabindex="-1" class="game"><div class="cover"><span class="art" style="background-image:url(./${cover})"></span>${icon('play')}</div><strong>${title}</strong><small>…</small></button><button tabindex="-1" class="like" aria-label="${t('В избранное')} — ${title}" aria-pressed="${liked.has(i)}">${icon('heart')}</button>`
    const button = card.firstElementChild
    let pressedAt = null
    button.onpointerdown = (e) => {
      pressedAt = e.pointerType === 'touch' ? e.timeStamp : null
    }
    button.onclick = (e) => {
      if (e.detail && pressedAt !== null && e.timeStamp - pressedAt >= 500)
        return
      go('play', games[i][2])
    }
    card.lastChild.onclick = () => {
      if (liked.has(i)) liked.delete(i)
      else liked.add(i)
      localStorage.setItem('deck-stars', JSON.stringify([...liked]))
      account?.scheduleSave()
      reorderGames()
    }
    grid.append(card)
  })
  refreshOnlineCounts()
}
clearInterval(onlineTimer)
onlineTimer = setInterval(() => {
  if (!document.hidden && route !== 'play' && route !== 'wardrobe')
    refreshOnlineCounts()
}, 15000)

const delay = (ms) => new Promise((r) => setTimeout(r, ms))
let route = '',
  moduleGame,
  transition = 0
function go(next, gameKey = 'lake') {
  if (next === route) return
  const key = gameKey === true ? 'hunt' : gameKey === false ? 'lake' : gameKey
  const url = new URL(location.href)
  url.searchParams.delete('v')
  url.searchParams.delete('solo')
  if (next !== 'play') url.searchParams.delete('room')
  if (key === 'hunt' || key === 'treats') url.searchParams.set('game', key)
  else url.searchParams.delete('game')
  history.pushState(
    { from: route },
    '',
    url.pathname + url.search + (next ? '#' + next : ''),
  )
  navigate(next)
}
function safeReload(hash) {
  try {
    const now = Date.now()
    const prev = Number(sessionStorage.getItem('meowbo-reload') || 0)
    if (now - prev < 10000) return false
    sessionStorage.setItem('meowbo-reload', String(now))
  } catch {
    // Ignore storage errors in private mode.
  }
  const url = new URL(location.href)
  url.searchParams.set('v', String(Date.now()))
  if (hash) url.hash = hash
  location.replace(url.href)
  return true
}
addEventListener('vite:preloadError', (e) => {
  e.preventDefault()
  safeReload(route === 'play' ? 'play' : '')
})
async function loadGameModule() {
  const g = currentGame()
  const load =
    g === 'hunt'
      ? () => import('./hunt.js')
      : g === 'treats'
        ? () => import('./treats.js')
        : () => import('./lake.js')
  try {
    return await load()
  } catch (err) {
    try {
      const res = await fetch(location.pathname, { cache: 'no-store' })
      if (res.ok && safeReload('play')) return null
    } catch {
      // Offline — fall through to single retry.
    }
    await delay(250)
    try {
      return await load()
    } catch {
      throw err
    }
  }
}
async function navigate(next) {
  social.close()
  const ticket = ++transition
  const previous = route
  closeChat()
  route = next
  renderLink()
  shop.cancel()
  closeProfile(false)
  if (next === 'play' || previous === 'play') {
    if (next === 'play') {
      const entry = games.find((g) => g[2] === currentGame()) || games[0]
      $('.load-bg').src = './' + entry[1]
      uiAudio.playEnter()
    } else uiAudio.playExit()
    document.body.classList.add('loading')
    lobby.inert = game.inert = true
    // A direct #play URL starts before the first account session exists.
    const syncBeforePlay = next !== 'play' ? null
      : connection === 'pending' ? initialLink.then(() => connection === 'ready')
      : account.refreshSave({ force: true })
    await delay(380)
    if (ticket !== transition) return
    try {
      if (next === 'play') {
        const [loaded, synced] = await Promise.all([
          loadGameModule(),
          syncBeforePlay,
        ])
        if (ticket !== transition) return
        if (previous !== 'play' &&
            (synced === false || connection === 'lost')) {
          route = previous
          history.replaceState(null, '', location.pathname + location.search + (previous ? '#' + previous : ''))
          lobby.inert = game.inert = false
          document.body.classList.remove('loading')
          setLink('lost')
          return
        }
        moduleGame = loaded
        if (!moduleGame || ticket !== transition) return
        game.hidden = false
        lobby.hidden = true
        const ready = startGame()
        await Promise.all([delay(350), ready])
      } else {
        moduleGame?.setPlaying(false)
        game.hidden = true
        lobby.hidden = false
        refreshSettings()
        refreshOnlineCounts()
        checkLink()
        uiAudio.setLobbyMusic(true, { restart: true })
      }
    } catch (error) {
      console.error(error)
      game.hidden = true
      lobby.hidden = false
      uiAudio.setLobbyMusic(true)
      history.replaceState(null, '', location.pathname + location.search)
      next = route = ''
      renderLink()
      alert(
        t(
          'Не удалось запустить игру. Проверьте подключение и поддержку WebGL 2.',
        ),
      )
    }
    if (ticket !== transition) return
    if (panel.hidden) lobby.inert = game.inert = false
    document.body.classList.remove('loading')
  }
  if (next === 'play') return
  resetCatalog()
  resetCloset()
  resetFriends()
  const dressing = next === 'wardrobe'
  const isFriends = next === 'friends'
  $('#closet').hidden = !dressing
  $('#friendsView').hidden = !isFriends
  catalog.hidden = dressing || isFriends
  $('#hanger').inert = dressing || connection !== 'ready'
  lobby.classList.toggle('dressing', dressing)
  $('#all').ariaPressed = !isFriends
  $('#friendsBtn').ariaPressed = isFriends
  $('nav').classList.toggle('friends', isFriends)
  if (!dressing && !isFriends && !grid.children.length) {
    catalog.scrollTop = 0
    render()
  }
  if (isFriends) {
    animateFriendsOnce = true
    animateReqsOnce = true
    renderFriendsView()
    refreshFriends()
  }
}
function back() {
  if (history.state?.from != null) history.back()
  else go('')
}
const current = () => location.hash.slice(1)
addEventListener('popstate', () => navigate(current()))
$('#back').onclick = back
$('#all').onclick = () => go('')
$('#friendsBtn').onclick = () => go('friends')
$('#hanger').onclick = () => go('wardrobe')
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.defaultPrevented) return
  if (!$('#mini').hidden) return social.close()
  if (!$('#profile').hidden && !$('#preferences').hidden && !languagePage.inert)
    expandLanguages(false)
  else if (
    !$('#profile').hidden &&
    !$('#preferences').hidden &&
    !accountPage.inert
  ) {
    if (accountStandalone) closeProfile()
    else expandAccount(false)
  } else if (!$('#profile').hidden && $('#disconnected').hidden) closeProfile()
  else if (route === 'play' && (moduleGame?.handleEscape?.() || moduleGame?.store?.handleEscape?.())) return
  else if (shop.fitting) shop.cancel()
  else if (route === 'wardrobe') back()
})
const shelf = $('#shelf')
const palette = $('#palette')
function buildPalette() {
  palette.replaceChildren()
  for (const [key, label] of [
    ['skin', 'Цвет кожи'],
    ['hairColor', 'Цвет волос'],
    ['eyeColor', 'Цвет глаз'],
    ['beardColor', 'Цвет бороды'],
  ]) {
    const title = t(label)
    const group = document.createElement('section')
    group.dataset.key = key
    group.innerHTML = '<h2>' + title + '</h2><div></div>'
    const row = group.lastChild
    colors[key].forEach((hex, i) => {
      const swatch = document.createElement('button')
      swatch.tabIndex = -1
      swatch.dataset.key = key
      swatch.dataset.value = hex
      swatch.style.setProperty(
        '--delay',
        (i % 9) * 15 + Math.floor(i / 9) * 35 + 'ms',
      )
      swatch.style.backgroundColor = '#' + hex
      swatch.setAttribute('aria-label', title + ' #' + hex)
      swatch.ariaPressed = shop.outfit[key] === hex
      swatch.onclick = () => {
        shop.recolor(key, hex)
      }
      row.append(swatch)
    })
    palette.append(group)
  }
}
buildPalette()
const wallet = $('#wallet')
shop.watch((look) => {
  for (const button of palette.querySelectorAll('button')) {
    button.ariaPressed = button.dataset.value === look[button.dataset.key]
  }
  wallet.textContent = number(shop.balance)
  wallet.setAttribute('aria-label', shop.balance + ' Meow Coins')
})
$('#buy').onclick = shop.buy
$('#cancel-fit').onclick = shop.cancel

let activeCategory
let dismissFit
let expanded
function previewImage(card, id) {
  const preview = new URL(`./previews/${id}.webp`, import.meta.url)
  card.style.setProperty('--item', `url("${preview}")`)
}

// Move the parent to the start of its row so even the last column can
// unfold to the right. A marker restores the exact catalogue order.
function closeVariants() {
  if (!expanded) return
  const { card, row, marker } = expanded
  card.ariaExpanded = false
  marker.replaceWith(card)
  row.remove()
  expanded = null
}
function openVariants(card, item) {
  const { id } = item
  const { key, options } = variants[id]
  const row = document.createElement('div')
  row.className = 'variants'
  row.setAttribute('role', 'group')
  row.setAttribute('aria-label', t(item.name))
  const marker = document.createComment(id)
  const first =
    Math.floor(Array.prototype.indexOf.call(shelf.children, card) / 4) * 4
  shelf.children[first].before(row)
  card.before(marker)
  card.ariaExpanded = true
  row.append(card)
  expanded = { row, card, marker, item, key }
  options.forEach(([value, name], i) => {
    const button = document.createElement('button')
    button.tabIndex = -1
    button.style.setProperty('--delay', i * 45 + 'ms')
    button.textContent = t(name)
    button.ariaPressed = shop.outfit[key] === value
    previewImage(button, variantCard(id, i))
    button.onclick = () => shop.chooseVariant(id, value)
    row.append(button)
  })
  row.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

function selectCard(card, item) {
  const wasOpen = expanded?.card === card
  const changing = expanded || variants[item.id]
  const positions = new Map()
  if (changing && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    for (const node of shelf.querySelectorAll('[data-id]'))
      positions.set(node, [node.offsetLeft, node.offsetTop])
  closeVariants()
  // First tap on a worn item reveals its variants. Second tap removes it.
  if (!wasOpen && variants[item.id] && shop.outfit[item.slot] === item.id) {
    if (shop.fitting && shop.fitting.id !== item.id) shop.cancel()
  } else shop.select(item)
  if (!wasOpen && variants[item.id]) openVariants(card, item)
  for (const [node, [x, y]] of positions) {
    const dx = x - node.offsetLeft,
      dy = y - node.offsetTop
    if (dx || dy)
      node.animate(
        [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }],
        { duration: 280, easing: 'cubic-bezier(.18,.83,.22,1)' },
      )
  }
}
function syncShelf() {
  const { fitting, outfit } = shop
  if (expanded) {
    const { row, item, key } = expanded
    if (outfit[item.slot] !== item.id) closeVariants()
    else
      variants[item.id].options.forEach(([value], i) => {
        row.children[i + 1].ariaPressed = outfit[key] === value
      })
  }
  const bar = $('#fitting')
  if (fitting) {
    dismissFit?.cancel()
    dismissFit = null
    bar.inert = false
    $('#nick').hidden = true
    bar.hidden = false
  } else if (!bar.hidden && !dismissFit) {
    bar.inert = true
    dismissFit = bar.animate(
      [
        { opacity: 1 },
        { opacity: 0, transform: 'translateY(-6px) scale(.94)' },
      ],
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180,
    )
    dismissFit.onfinish = () => {
      bar.hidden = true
      $('#nick').hidden = false
      dismissFit = null
    }
  }
  if (fitting) {
    const missing = fitting.price - shop.balance
    $('#buy').disabled = missing > 0
    $('#buy span').textContent = missing > 0 ? t('Не хватает') : t('Купить')
    $('#buy .coins').textContent = missing > 0 ? missing : fitting.price
    $('#buy').setAttribute(
      'aria-label',
      missing > 0
        ? t('Не хватает') + ' ' + missing + ' Meow Coins'
        : t('Купить') +
            ' «' +
            t(fitting.name) +
            '» ' +
            t('за') +
            ' ' +
            fitting.price +
            ' Meow Coins',
    )
  }
  // A purchase in another tab can add a piece while the backpack is open.
  if (activeCategory === 'backpack') {
    const owned = shop.itemsFor('backpack')
    if (owned.length !== shelf.querySelectorAll('[data-id]').length)
      renderCards(owned)
  }
  for (const card of shelf.querySelectorAll('[data-id]')) {
    const { id, slot } = card.dataset
    if (variants[id]) {
      const { key, options } = variants[id]
      if (id !== 'phones')
        previewImage(
          card,
          variantCard(
            id,
            options.findIndex(([value]) => value === outfit[key]),
          ),
        )
    }
    const trying = fitting?.id === id
    card.ariaPressed = outfit[slot] === id
    card.classList.toggle('trying', trying)
    if (shop.owns(id)) {
      if (card.childElementCount) card.replaceChildren()
      card.setAttribute('aria-label', card.dataset.name)
    }
  }
}
shop.watch(syncShelf)
shelf.oncontextmenu = (e) => e.preventDefault()
const categories = document.querySelectorAll('.categories button')
for (const category of categories) {
  category.onclick = () => {
    for (const tab of categories) tab.ariaPressed = tab === category
    closet.scrollTop = 0
    resetCloset()
    closeVariants()
    const filter = category.dataset.icon
    palette.hidden = filter !== 'colors' && filter !== 'face'
    for (const section of palette.children)
      section.hidden = filter === 'face' && section.dataset.key !== 'eyeColor'
    shelf.hidden = filter === 'colors'
    shelf.classList.toggle('face', filter === 'face')
    if (shelf.hidden) {
      activeCategory = filter
      shelf.replaceChildren()
      syncShelf()
      return
    }
    if (filter === 'backpack') shop.cancel()
    activeCategory = filter
    renderCards(shop.itemsFor(filter))
    syncShelf()
  }
}
const faceHeadings = {
  eyeStyle: 'Глаза',
  brows: 'Брови и детали',
  moustache: 'Усы и борода',
}
function renderCards(list) {
  closeVariants()
  shelf.replaceChildren()
  for (const item of list) {
    const { id, slot, name, price } = item
    if (activeCategory === 'face') {
      const label = faceHeadings[slot]
      if (label && shelf.lastElementChild?.dataset.slot !== slot) {
        const heading = document.createElement('h2')
        heading.textContent = t(label)
        shelf.append(heading)
      }
    }
    const card = document.createElement('button')
    card.tabIndex = -1
    card.dataset.slot = slot
    card.dataset.id = id
    card.dataset.name = t(name)
    if (!shop.owns(id)) {
      const cost = document.createElement('span')
      cost.className = 'coins'
      cost.textContent = price
      card.append(cost)
      card.setAttribute(
        'aria-label',
        t('Примерить') + ' «' + t(name) + '», ' + price + ' Meow Coins',
      )
    }
    card.style.setProperty(
      '--delay',
      Math.min(shelf.childElementCount, 11) * 28 + 'ms',
    )
    previewImage(card, id)
    if (variants[id]) card.ariaExpanded = false
    card.onclick = () => selectCard(card, item)
    shelf.append(card)
  }
}
categories[0].click()
const prefsEl = $('#preferences')
const settingsPage = $('#settingsPage')
const locales = $('#languages')
const localeButton = $('#locale')
const languagePage = $('#languagePage')
const accountButton = $('#accountOpen')
const accountPage = $('#accountPage')
let accountStandalone = false
let prefsAnimTimer = null

function activePrefsPage() {
  if (!accountPage.inert) return accountPage
  if (!languagePage.inert) return languagePage
  return settingsPage
}

function measurePrefsHeight() {
  const page = activePrefsPage()
  const cs = getComputedStyle(prefsEl)
  const padY =
    (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)
  return Math.ceil(page.offsetHeight + padY)
}

function syncPrefsHeight(animate = true) {
  if (prefsEl.hidden) return
  const target = measurePrefsHeight()
  if (!target) return
  clearTimeout(prefsAnimTimer)
  if (!animate) {
    prefsAnimTimer = null
    prefsEl.classList.add('no-anim')
    prefsEl.style.height = target + 'px'
    prefsEl.offsetHeight
    prefsEl.classList.remove('no-anim')
    return
  }
  prefsEl.classList.remove('no-anim')
  prefsEl.style.height = target + 'px'
  prefsAnimTimer = setTimeout(() => {
    prefsAnimTimer = null
  }, 320)
}

if (typeof ResizeObserver !== 'undefined') {
  const prefsRO = new ResizeObserver(() => {
    if (prefsEl.hidden) return
    const target = measurePrefsHeight()
    if (!target) return
    if (prefsAnimTimer) {
      prefsEl.style.height = target + 'px'
      return
    }
    prefsEl.classList.add('no-anim')
    prefsEl.style.height = target + 'px'
    prefsEl.offsetHeight
    prefsEl.classList.remove('no-anim')
  })
  prefsRO.observe(settingsPage)
  prefsRO.observe(languagePage)
  prefsRO.observe(accountPage)
}

function expandLanguages(open, animate = true) {
  if (open) accountPage.inert = true
  languagePage.inert = !open
  settingsPage.inert = open || !accountPage.inert
  if (open) {
    $('#languageBack').focus({ preventScroll: true })
    if (locales.scrollHeight > locales.clientHeight) {
      locales
        .querySelector('[aria-pressed=true]')
        ?.scrollIntoView({ block: 'nearest' })
    }
  }
  localeButton.ariaExpanded = open
  accountButton.ariaExpanded = !accountPage.inert
  syncPrefsHeight(animate)
}
function expandAccount(open, animate = true) {
  if (open && route === 'play') open = false
  if (open) languagePage.inert = true
  accountPage.inert = !open
  settingsPage.inert = open || !languagePage.inert
  if (open) {
    renderAccountUi()
    resetAccountBody()
    if (!accountStandalone) $('#accountBack').focus({ preventScroll: true })
  }
  accountButton.ariaExpanded = open
  localeButton.ariaExpanded = !languagePage.inert
  syncPrefsHeight(animate)
}
localeButton.onclick = () => expandLanguages(true)
$('#languageBack').onclick = () => {
  expandLanguages(false)
  localeButton.focus({ preventScroll: true })
}
accountButton.onclick = () => {
  accountStandalone = false
  $('#accountBack').hidden = false
  $('#accountDone').hidden = true
  expandAccount(true)
}
$('#accountBack').onclick = () => {
  expandAccount(false)
  accountButton.focus({ preventScroll: true })
}
function refreshSettings(keepPage = false, animateHeight = false) {
  $('#accountPref').hidden = route === 'play'
  if (!keepPage) {
    languagePage.inert = true
    accountPage.inert = true
    settingsPage.inert = false
    localeButton.ariaExpanded = false
    accountButton.ariaExpanded = false
  }
  for (const b of locales.children) {
    b.ariaPressed = b.dataset.lang === language
    if (b.dataset.lang === language)
      localeButton.firstElementChild.replaceChildren(
        b.firstElementChild.cloneNode(true),
        b.textContent,
      )
  }
  $('#sound').ariaChecked = localStorage.getItem('deck-muted') !== 'true'
  $('#soundsUI').ariaChecked = localStorage.getItem('deck-ui-muted') !== 'true'
  renderAccountUi()
  if (!prefsEl.hidden) syncPrefsHeight(animateHeight)
}
for (const [id, key] of [
  ['#sound', 'deck-muted'],
  ['#soundsUI', 'deck-ui-muted'],
]) {
  $(id).onclick = () => {
    localStorage.setItem(key, localStorage.getItem(key) !== 'true')
    if (route === 'play') moduleGame.refreshSound()
    if (key === 'deck-ui-muted') uiAudio.refresh()
    refreshSettings(true)
  }
}
for (const [code, label, flag] of [
  ['ru', 'Русский', new URL('./ru.svg', import.meta.url)],
  ['en', 'English', new URL('./gb.svg', import.meta.url)],
]) {
  const button = document.createElement('button')
  button.dataset.lang = code
  button.lang = code
  const image = new Image()
  image.src = flag
  image.alt = ''
  image.draggable = false
  button.append(image, label)
  locales.append(button)
  button.onclick = () => {
    setLanguage(button.dataset.lang)
    moduleGame?.store?.update()
    renderLink()
    expandLanguages(false, true)
    refreshSettings(true, true)
    refreshSessionText()
    $('#profile dialog').setAttribute('aria-label', t('Настройки'))
    render($('#fav').ariaPressed === 'true')
    buildPalette()
    $('.categories [aria-pressed=true]').onclick()
    wallet.textContent = number(shop.balance)
    account?.scheduleSave()
    localeButton.focus({ preventScroll: true })
  }
}
$('#accountQuick').onclick = () => showPanel('account')
$('#settings').onclick = () => showPanel('settings')
$('#settingsDone').onclick = () => closeProfile()
$('#accountDone').onclick = () => closeProfile()
const NICK_WORDS = ['Meow', 'Kitten', 'Fox', 'Lynx', 'Puma', 'Neko', 'Mochi', 'Boba', 'Cloud', 'Pixel']
function getOrCreateNick() {
  let stored = localStorage.getItem('deck-name')
  if (!stored || stored === 'Player_01') {
    stored =
      NICK_WORDS[Math.floor(Math.random() * NICK_WORDS.length)] +
      '_' +
      Math.floor(1000 + Math.random() * 9000)
    localStorage.setItem('deck-name', stored)
  }
  return stored
}
const name = $('#nick span'),
  input = $('#profile dialog > form input')
name.textContent = getOrCreateNick()
function syncNickBadge() {
  const nickBtn = $('#nick')
  nickBtn.querySelector('.verified-cat')?.remove()
  if (isVerified()) {
    name.after(catBadge())
  }
}
syncNickBadge()
const panel = $('#profile')
const fitName = watchEditor(panel, (w, h) => {
  panel.classList.toggle('compact', h < 255)
  panel.classList.toggle('short', h < 146)
})
input.form.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button') && document.activeElement === input)
    e.preventDefault()
})
let closing = false
platform().ready()
let viewing, countdown, offerStatus, adChecking = false, huntAd = false, pendingExchange = null
let adAttempt = 0
function renderMeowExchange() {
  if (!pendingExchange) return
  const { pack, art } = pendingExchange
  $('#exchangePrompt').textContent =
    t('Купить жетоны за') + ' ' + number(pack.cost) + '\u00a0Meow\u00a0Coins?'
  $('#exchangeArt').src = art
  $('#exchangeGain').textContent = '+' + number(pack.tokens) + ' ' + t('жетонов')
  $('#exchangeBalance').textContent = number(shop.balance) + ' Meow Coins ' + t('на балансе')
  $('#exchangeCancel').textContent = t('Отмена')
  const missing = pack.cost - shop.balance
  const buyBtn = $('#exchangeBuy')
  buyBtn.innerHTML =
    missing > 0
      ? t('Не хватает') + ' <i></i>' + number(missing)
      : t('Купить') + ' <i></i>' + number(pack.cost)
  buyBtn.disabled = missing > 0
}
shop.watch(() => {
  if (!panel.hidden && !$('#meowExchange').hidden) renderMeowExchange()
})
function setWatchBusy(busy) {
  adChecking = busy
  const button = $('#watch')
  button.classList.toggle('busy', busy)
  button.setAttribute('aria-busy', busy ? 'true' : 'false')
}
function updateWatch() {
  clearTimeout(countdown)
  const button = $('#watch')
  const label = button.querySelector('span:not(.btn-orbit)')
  if (button.hidden || panel.hidden || $('#reward').hidden || closing) return
  if (!huntAd && isVerified()) {
    button.classList.remove('cooldown')
    button.removeAttribute('aria-disabled')
    label.textContent = t('Получить')
    button.removeAttribute('aria-label')
    return
  }
  const seconds = shop.waitSeconds
  button.classList.toggle('cooldown', seconds > 0)
  if (seconds > 0) button.setAttribute('aria-disabled', 'true')
  else button.removeAttribute('aria-disabled')
  if (!seconds) {
    if (offerStatus === 'rewarded') return offer()
    label.textContent = t('Смотреть')
    button.removeAttribute('aria-label')
    return
  }
  const time =
    Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
  label.textContent = time
  button.setAttribute('aria-label', t('Следующий просмотр через') + ' ' + time)
  countdown = setTimeout(updateWatch, 1000)
}
shop.watch(updateWatch)
document.addEventListener('visibilitychange', updateWatch)
function offer(status = 'idle') {
  offerStatus = status
  const playing = status === 'playing'
  const earned = status === 'rewarded'
  $('#offer').hidden = playing && standalone
  $('#promo').hidden = !$('#offer').hidden
  $('#prompt').textContent = {
    idle: t(huntAd ? 'Посмотреть рекламу за жетоны?' : 'Посмотреть рекламу за монеты?'),
    playing: t('Загружаем рекламу…'),
    rewarded: t(huntAd ? 'Жетоны начислены!' : 'Монеты начислены!'),
    cancelled: t('Просмотр прерван. Попробовать ещё?'),
    failed: t('Реклама пока недоступна. Попробуй позже.'),
  }[status]
  $('.prize small').textContent = earned ? t('Получено') : t('Получишь')
  $('.prize strong').textContent =
    huntAd ? '+' + adTokens + ' ' + t('жетонов')
      : '+' + (isVerified() ? 100 : adCoins) + ' Meow Coins'
  $('#watch').hidden = playing
  updateWatch()
  $('#skip').textContent = earned
    ? t('Готово')
    : playing
      ? t('Закрыть без награды')
      : t('Отмена')
}
$('#watch').onclick = async () => {
  if (!huntAd && isVerified()) {
    shop.grantBonus(100)
    offer('rewarded')
    return
  }
  if (viewing || adChecking || closing || shop.waitSeconds) return
  const attempt = ++adAttempt
  const placement = huntAd ? 'hunt_tokens' : 'menu_coins'
  setWatchBusy(true)
  let adSessionId = ''
  try {
    const start = await account.startAd(placement)
    if (attempt !== adAttempt) return
    if (closing || panel.hidden || $('#reward').hidden) {
      setWatchBusy(false)
      return
    }
    if (!start?.allowed || !start?.adSessionId) {
      setWatchBusy(false)
      updateWatch()
      return
    }
    adSessionId = start.adSessionId
  } catch {
    if (attempt !== adAttempt) return
    setWatchBusy(false)
    if (!closing && !panel.hidden && !$('#reward').hidden) offer('failed')
    return
  }
  setWatchBusy(false)
  const request = (viewing = new AbortController())
  $('#promo progress').value = 0
  offer('playing')
  $('#skip').focus()
  const result = await ads.rewarded({
    placement,
    progress: $('#promo progress'),
    signal: request.signal,
    grant: async () => {
      try {
        const res = await account.claimAdReward(adSessionId)
        return Boolean(res?.ok)
      } catch {
        return false
      }
    },
  })
  if (viewing !== request) return
  viewing = null
  offer(shop.waitSeconds && result !== 'rewarded' ? 'idle' : result)
}
let switchingPause = false
async function switchPausePanel(mode) {
  if (closing || switchingPause || panel.hidden) return
  const dialog = $('#profile dialog')
  const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches
  const dir = mode === 'settings' ? 1 : -1
  switchingPause = true
  dialog.inert = true
  if (animate) {
    await dialog.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: `translateX(${-dir * 0.65}em) scale(.975)` },
      ],
      { duration: 115, easing: 'ease-in' },
    ).finished
  }
  dialog.inert = false
  switchingPause = false
  if (panel.hidden || closing || route !== 'play') return
  showPanel(mode, true)
  if (mode === 'exit') $('#pauseSettings').focus()
  if (animate) {
    dialog.animate(
      [
        { opacity: 0, transform: `translateX(${dir * 0.65}em) scale(.975)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 205, easing: 'cubic-bezier(.2,.75,.25,1)' },
    )
  }
}
$('#pauseSettings').onclick = () => switchPausePanel('settings')
function showPanel(mode, switching = false) {
  if (closing || (!panel.hidden && !switching)) return
  const settings = mode === 'settings'
  const accountDirect = mode === 'account' && route !== 'play'
  const prefs = settings || accountDirect
  prefsEl.hidden = !prefs
  const exit = mode === 'exit'
  huntAd = mode === 'huntReward'
  const huntExchange = mode === 'huntExchange'
  const reward = mode === 'reward' || huntAd
  $('#reward').classList.toggle('huntPrize', huntAd)
  const disconnected = mode === 'disconnected'
  $('#pauseSettings').hidden = !exit
  social.room(exit)
  $('#leave').hidden = !exit
  $('#disconnected').hidden = !disconnected
  $('#reward').hidden = !reward
  $('#meowExchange').hidden = !huntExchange
  $('#profile dialog > form').hidden = exit || reward || prefs || disconnected || huntExchange
  $('#profile dialog').setAttribute(
    'aria-label',
    accountDirect
      ? t('Аккаунт')
      : settings
        ? t('Настройки')
        : huntExchange
          ? t('Купить жетоны')
          : reward
            ? t(huntAd ? 'Жетоны за рекламу' : 'Meow Coins за рекламу')
            : exit
              ? t('Выйти из игры?')
              : disconnected
                ? t('Соединение прервано')
                : t('Сменить никнейм'),
  )
  panel.classList.toggle('editing', mode === 'name')
  panel.hidden = false
  lobby.inert = game.inert = true
  if (prefs) {
    accountStandalone = accountDirect
    $('#accountBack').hidden = accountDirect
    $('#accountDone').hidden = !accountDirect
    $('#accountPref').hidden = route === 'play'
    prefsEl.classList.add('no-anim')
    if (accountDirect) {
      languagePage.inert = true
      settingsPage.inert = true
      accountPage.inert = false
      accountButton.ariaExpanded = true
      localeButton.ariaExpanded = false
      refreshSettings(true)
      $('#accountDone').focus()
    } else {
      refreshSettings(false)
      $('#settingsDone').focus()
    }
    syncPrefsHeight(false)
  } else if (huntExchange) {
    renderMeowExchange()
    $('#exchangeCancel').focus()
  } else if (reward) {
    offer()
    $(shop.waitSeconds ? '#skip' : '#watch').focus()
  } else if (exit) {
    if (!switching) {
      moduleGame.confirmExit()
      uiAudio.playExitOpen()
    }
    $('#stay').focus()
  } else if (disconnected) {
    moduleGame?.confirmExit()
    $('#reconnect').focus()
  } else {
    $('#nameError').textContent = ''
    input.value = name.textContent
    fitName()
    input.focus({ preventScroll: true })
    input.setSelectionRange(input.value.length, input.value.length)
  }
}
$('#earn').onclick = () => showPanel('reward')
$('#skip').onclick = () => closeProfile()
$('#exchangeCancel').onclick = () => closeProfile()
$('#exchangeBuy').onclick = async () => {
  if (!pendingExchange || $('#exchangeBuy').disabled) return
  const packId = pendingExchange.pack.id
  const buyBtn = $('#exchangeBuy')
  buyBtn.disabled = true
  try {
    if (account?.getState().dbReady) {
      await account.exchangeHuntTokens(packId)
    } else {
      shop.exchangeMeow(packId)
    }
    closeProfile()
  } catch {
    buyBtn.disabled = false
  }
}
$('#nick').onclick = () => showPanel('name')
$('#home').onclick = () => {
  closeChat()
  showPanel('exit')
}
onDisconnect(() => {
  if (route !== 'play') return
  closeChat()
  if (!panel.hidden && $('#disconnected').hidden)
    showPanel('disconnected', true)
  else showPanel('disconnected')
})
$('#upgrade').onclick = () => {
  const url = new URL(location.href)
  url.searchParams.set('v', String(Date.now()))
  location.replace(url.href)
}
async function closeProfile(resume = true) {
  if (panel.hidden || closing || switchingPause) return
  if (resume && route === 'play' && !$('#preferences').hidden) {
    return switchPausePanel('exit')
  }
  clearTimeout(countdown)
  adAttempt++
  setWatchBusy(false)
  viewing?.abort()
  viewing = null
  closing = true
  const wasHuntService = huntAd || !$('#meowExchange').hidden
  const exit = !$('#leave').hidden
  const wasDisconnected = !$('#disconnected').hidden
  panel.classList.add('closing')
  input.blur()
  await delay(matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220)
  social.room(false)
  panel.hidden = true
  panel.classList.remove('closing')
  closing = false
  lobby.inert = game.inert = false
  if (wasHuntService) {
    if (resume) moduleGame?.store?.focusTop?.()
    return
  }
  if (resume && !wasDisconnected)
    $(
      !$('#preferences').hidden
        ? accountStandalone
          ? '#accountQuick'
          : '#settings'
        : !$('#reward').hidden
          ? '#earn'
          : exit
            ? '#home'
            : '#nick',
    ).focus({
      preventScroll: true,
    })
}
$('#exit').onclick = $('#disconnectMenu').onclick = async () => {
  await closeProfile(false)
  if (route === 'play') back()
}
$('#reconnect').onclick = async () => {
  await closeProfile(false)
  if (route !== 'play' || !moduleGame) return
  document.body.classList.add('loading')
  lobby.inert = game.inert = true
  await delay(280)
  if (route !== 'play') {
    document.body.classList.remove('loading')
    lobby.inert = game.inert = false
    return
  }
  await moduleGame.setPlaying(false)
  const ready = startGame()
  await Promise.all([delay(350), ready])
  if (panel.hidden) lobby.inert = game.inert = false
  document.body.classList.remove('loading')
}
$('#cancel').onclick = $('#stay').onclick = () => closeProfile()
let nameTicket = 0
input.oninput = () => {
  $('#nameError').textContent = ''
  nameTicket++
}
$('#profile form').onsubmit = async (e) => {
  e.preventDefault()
  const ticket = ++nameTicket
  const raw = input.value
  $('#nameError').textContent = t('Проверяем…')
  const { value, error, verified, token } = await validateName(raw)
  if (ticket !== nameTicket || closing || panel.hidden || raw !== input.value)
    return
  if (error) {
    $('#nameError').textContent = error
    return
  }
  $('#nameError').textContent = ''
  localStorage.setItem('deck-name', (name.textContent = value))
  if (verified && token) localStorage.setItem('deck-verified', token)
  else localStorage.removeItem('deck-verified')
  syncNickBadge()
  sendName(value, token || '')
  account?.scheduleSave(150)
  closeProfile()
}

let account = null
let transferCountdown = null
let activeTransferCode = ''
let activeTransferExpires = 0
let googleBusy = false

function setTransferFeedback(msg, isError = false) {
  const wrap = $('#transferStatusWrap')
  const el = $('#transferStatus')
  if (msg) {
    el.textContent = msg
    el.classList.toggle('err', Boolean(isError))
    wrap.classList.add('open')
  } else {
    wrap.classList.remove('open')
  }
}

function updateTransferTimer() {
  clearInterval(transferCountdown)
  transferCountdown = null
  const wrap = $('#transferCodeWrap')
  if (!activeTransferCode || Date.now() >= activeTransferExpires) {
    activeTransferCode = ''
    wrap.classList.remove('open')
    return
  }
  $('#transferCodeValue').textContent = activeTransferCode
  wrap.classList.add('open')
  const tick = () => {
    const left = Math.max(0, Math.ceil((activeTransferExpires - Date.now()) / 1000))
    if (!left) {
      activeTransferCode = ''
      wrap.classList.remove('open')
      clearInterval(transferCountdown)
      transferCountdown = null
      return
    }
    const mm = String(Math.floor(left / 60)).padStart(2, '0')
    const ss = String(left % 60).padStart(2, '0')
    $('#transferTimer').textContent = `${mm}:${ss}`
  }
  tick()
  transferCountdown = setInterval(tick, 1000)
}

function renderAccountUi() {
  if (!account) return
  const st = account.getState()
  const providers = st.account?.providers || []
  const google = !st.crazyGames && providers.find((p) => p.provider === 'google')
  const cg = providers.find((p) => p.provider === 'crazygames')
  const shortId = st.account?.id ? '#' + st.account.id.slice(0, 6).toUpperCase() : ''
  const isOffline = st.status === 'offline' || st.syncState === 'error'
  const isSignedIn = Boolean(google || cg)

  // Lobby quick button (to the left of Settings)
  const quickBtn = $('#accountQuick')
  const quickIco = quickBtn.querySelector('.acc-ico')
  const quickAvatar = $('#accountAvatar')
  const profileAvatar = $('#profileAvatar')
  const quickLabel = quickBtn.querySelector('span')
  if (isSignedIn) {
    quickBtn.classList.remove('guest')
    quickLabel.textContent = t('Авторизован')
  } else if (st.crazyGames && !st.cgAccountAvailable) {
    quickBtn.classList.remove('guest')
    quickLabel.textContent = t('Аккаунт')
  } else {
    quickBtn.classList.add('guest')
    quickLabel.textContent = t('Войти')
  }
  if (st.account?.id && st.status !== 'offline') {
    const targetSrc = `${SERVER_URL}/account/avatar/${encodeURIComponent(st.account.id)}?v=${avatarBump}`
    if (quickAvatar.dataset.src !== targetSrc) {
      quickAvatar.dataset.src = targetSrc
      quickAvatar.onload = () => {
        quickAvatar.hidden = false
        quickIco.style.display = 'none'
        quickBtn.classList.add('has-avatar')
        if (profileAvatar) {
          profileAvatar.src = targetSrc
          profileAvatar.hidden = false
        }
      }
      quickAvatar.onerror = () => {
        quickAvatar.hidden = true
        quickIco.style.display = ''
        quickBtn.classList.remove('has-avatar')
        if (profileAvatar) profileAvatar.hidden = true
      }
      quickAvatar.src = targetSrc
    }
  } else {
    quickAvatar.hidden = true
    quickIco.style.display = ''
    quickBtn.classList.remove('has-avatar')
    if (profileAvatar) profileAvatar.hidden = true
  }

  // Settings row pill summary
  const dot = document.createElement('i')
  dot.className =
    'acc-dot' +
    (st.status === 'offline' ? ' offline' : st.account?.isGuest !== false ? ' guest' : '')
  const summaryLabel = google
    ? 'Google'
    : cg
      ? 'CrazyGames'
      : t('Гость')
  accountButton.firstElementChild.replaceChildren(dot, summaryLabel)

  // Account page header card
  if (google && cg) {
    $('#accountTitle').textContent = 'Google · CrazyGames'
    $('#accountSub').textContent = google.email || cg.displayName || shortId
  } else if (google) {
    $('#accountTitle').textContent = google.displayName || 'Google'
    $('#accountSub').textContent = google.email || shortId
  } else if (cg) {
    $('#accountTitle').textContent = cg.displayName || 'CrazyGames'
    $('#accountSub').textContent = `CrazyGames · ${shortId}`
  } else {
    $('#accountTitle').textContent = t('Гость')
    $('#accountSub').textContent = shortId ? `ID ${shortId}` : ''
  }

  const syncEl = $('#accountSync')
  syncEl.classList.toggle('offline', isOffline)
  syncEl.textContent = isOffline
    ? t('Офлайн')
    : st.syncState === 'saving'
      ? t('Сохранение…')
      : t('В облаке')

  $('#accountEnvBadge').hidden = st.env !== 'test'
  $('#accountEnvBadge').textContent = t('DEV · Сохранения отдельно от основы')

  // Provider buttons (strictly obeys CrazyGames rules: NO Google / NO Sign-Out on CrazyGames!)
  const googleBtn = $('#googleSignIn')
  const cgSignIn = $('#cgSignIn')
  const signOutBtn = $('#accountSignOut')

  if (st.crazyGames) {
    googleBtn.hidden = true
    signOutBtn.hidden = true
    cgSignIn.hidden = Boolean(cg) || !st.cgAccountAvailable
  } else {
    cgSignIn.hidden = true
    const needsGoogle = !google && st.status === 'ready' && Boolean(st.googleClientId)
    googleBtn.hidden = !needsGoogle
    googleBtn.disabled = googleBusy
    googleBtn.querySelector('span').textContent = googleBusy
      ? t('Входим…')
      : t('Войти через Google')
    signOutBtn.hidden = st.status !== 'ready' || st.account?.isGuest !== false
  }
}

account = createAccountClient({
  collectLocalSave() {
    return {
      nickname: getOrCreateNick(),
      favorites: [...liked],
    }
  },
  applySave(save) {
    if (typeof save.nickname === 'string' && save.nickname) {
      localStorage.setItem('deck-name', save.nickname)
      name.textContent = save.nickname
      if (save.verified && save.verifiedToken) {
        localStorage.setItem('deck-verified', save.verifiedToken)
      } else {
        localStorage.removeItem('deck-verified')
      }
      syncNickBadge()
      sendName(save.nickname, save.verifiedToken || '')
    }
    if (Array.isArray(save.favorites)) {
      const nextFavs = new Set(save.favorites)
      const sameFavs =
        nextFavs.size === liked.size && [...nextFavs].every((id) => liked.has(id))
      if (!sameFavs) {
        liked.clear()
        for (const id of nextFavs) liked.add(id)
        localStorage.setItem('deck-stars', JSON.stringify([...liked]))
        if (!grid.children.length) {
          render()
        } else {
          reorderGames()
        }
      }
    }
    shop.replace({
      balance: save.balance,
      hunt: save.hunt,
      nextAd: save.nextAd,
      owned: save.owned,
      outfit: save.outfit,
    })
    wallet.textContent = number(shop.balance)
    syncShelf()
  },
})

const gate = $('#linkGate')
const retryLink = $('#retryLink')
let connection = 'pending'
let checking = false
let linkTimer, hideGateTimer
function renderLink() {
  const blocked = connection !== 'ready' && route !== 'play'
  if (blocked) {
    social.close()
    clearTimeout(hideGateTimer)
    gate.hidden = false
    gate.classList.remove('closing')
    gate.classList.toggle('lost', connection === 'lost')
  } else if (!gate.hidden && !gate.classList.contains('closing')) {
    gate.classList.add('closing')
    const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220
    hideGateTimer = setTimeout(() => { gate.hidden = true }, delay)
  }
  gate.inert = !blocked
  lobby.classList.toggle('pending', connection === 'pending')
  for (const child of lobby.children) {
    if (child.id !== 'hanger') child.inert = blocked
  }
  $('#hanger').inert = blocked || route === 'wardrobe'
  $('#profile').inert = blocked
  $('#linkDot').title = connection === 'ready' ? t('В сети') : connection === 'lost' ? t('Нет связи') : t('Подключение…')
  retryLink.disabled = checking
  retryLink.textContent = checking ? t('Подключение…') : t('Переподключиться')
}
function setLink(next) {
  connection = next
  renderLink()
  clearTimeout(linkTimer)
  linkTimer = setTimeout(checkLink, next === 'ready' ? 10000 : 4000)
}
async function checkLink() {
  if (checking || document.hidden || route === 'play') return
  if (!navigator.onLine) return setLink('lost')
  checking = true
  retryLink.disabled = true
  retryLink.textContent = t('Подключение…')
  const initial = account.getState().status !== 'ready' || !account.getState().token
  let ok = false
  try {
    if (initial) {
      await account.init()
      ok = account.getState().status === 'ready'
    } else {
      ok = await account.refreshSave()
    }
  } finally {
    checking = false
    const st = account.getState()
    if (ok === null) setLink(connection)
    else if (ok && navigator.onLine && st.syncState !== 'error') {
      if (connection === 'lost') refreshOnlineCounts()
      setLink('ready')
    } else setLink('lost')
  }
}
retryLink.onclick = checkLink
addEventListener('offline', () => setLink('lost'))
addEventListener('online', checkLink)
document.addEventListener('visibilitychange', checkLink)
const social = setupSocial(account, avatarNode, refreshFriends, (id, relation) => {
  const result = friendsSearchResults.find(u => u.id === id)
  if (result) result.relation = relation
})
let friendsInitDone = false
account.watch((st) => {
  if (st.syncState === 'error' || st.status === 'offline') setLink('lost')
  else if (st.status === 'ready' && st.syncState === 'saved' && navigator.onLine && !checking)
    setLink('ready')
  renderAccountUi()
  scheduleAvatarUpload()
  if (st.token && !friendsInitDone) {
    friendsInitDone = true
    refreshFriends()
  }
})
renderLink()
const initialLink = checkLink()

// Friends & 256px WebP Avatar System
let friendsState = { friends: [], incoming: [], outgoing: [] }
let friendsSubTab = 'list'
let friendsSearchResults = []
let lastFriendsSig = ''
let lastFriendsIdsSig = ''
let lastSearchSig = ''
let lastReqsSig = ''
let animateFriendsOnce = true
let animateReqsOnce = true
let searchTimer = null
let avatarTimer = null
let lastAvatarSig = ''
let avatarBump = 0

function scheduleAvatarUpload(force = false) {
  const st = account.getState()
  if (!st.token || !st.account?.id) return
  const sig = JSON.stringify(shop.outfit)
  if (!force && sig === lastAvatarSig) return
  clearTimeout(avatarTimer)
  avatarTimer = setTimeout(async () => {
    try {
      const { captureAvatarWebp } = await import('./stage.js')
      const blob = await captureAvatarWebp(0.74)
      if (blob) {
        const res = await account.uploadAvatar(blob)
        if (res?.ok) {
          lastAvatarSig = sig
          avatarBump = res.avatarAt || Date.now()
          renderAccountUi()
        }
      }
    } catch {
      // Ignore avatar capture errors in headless/no-webgl environments.
    }
  }, 1100)
}

shop.watch(() => {
  if (!shop.fitting) scheduleAvatarUpload()
})

function avatarNode(id, avatarAt) {
  const wrap = document.createElement('div')
  wrap.className = 'friend-avatar'
  wrap.dataset.player = id
  if (avatarAt) {
    const img = document.createElement('img')
    img.loading = 'lazy'
    img.alt = ''
    img.src = `${SERVER_URL}/account/avatar/${encodeURIComponent(id)}?v=${avatarAt}`
    img.onerror = () => {
      wrap.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.2" r="3.8"/><path d="M5 19.6c1.2-3.5 3.9-5.1 7-5.1s5.8 1.6 7 5.1"/></svg>`
    }
    wrap.append(img)
  } else {
    wrap.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.2" r="3.8"/><path d="M5 19.6c1.2-3.5 3.9-5.1 7-5.1s5.8 1.6 7 5.1"/></svg>`
  }
  return wrap
}

function updateFriendBadges() {
  const hasIncoming = (friendsState.incoming?.length || 0) > 0
  const navDot = $('#friendsBtn .nav-dot')
  const reqDot = $('#frTabReqs .req-dot')
  if (navDot) navDot.hidden = !hasIncoming
  if (reqDot) reqDot.hidden = !hasIncoming
}

function renderFriendsView() {
  updateFriendBadges()
  const searchEl = $('#friendsSearchResults')
  const listEl = $('#friendsList')
  const reqsEl = $('#friendsRequests')
  const q = $('#friendSearch')?.value.trim() || ''

  $('#frTabList').setAttribute('aria-selected', String(friendsSubTab === 'list'))
  $('#frTabReqs').setAttribute('aria-selected', String(friendsSubTab === 'reqs'))
  $('.friends-tabs')?.classList.toggle('reqs', friendsSubTab === 'reqs')

  if (q) {
    searchEl.hidden = false
    listEl.hidden = true
    reqsEl.hidden = true
    const nextSearchSig = q + '|' + JSON.stringify(friendsSearchResults)
    if (nextSearchSig === lastSearchSig) return
    lastSearchSig = nextSearchSig
    searchEl.replaceChildren()
    if (!friendsSearchResults.length) {
      searchEl.innerHTML = `<p class="friends-empty">${t('Никого не найдено')}</p>`
      return
    }
    for (let i = 0; i < friendsSearchResults.length; i++) {
      const u = friendsSearchResults[i]
      const card = document.createElement('div')
      card.className = 'friend-card enter'
      card.style.setProperty('--delay', Math.min(i, 10) * 32 + 'ms')
      card.append(avatarNode(u.id, u.avatarAt))
      const info = document.createElement('div')
      info.className = 'friend-info'
      const name = document.createElement('div')
      name.className = 'friend-name'
      name.textContent = u.nickname
      if (u.verified) name.append(catBadge())
      info.append(name)
      card.append(info)

      const actions = document.createElement('div')
      actions.className = 'friend-actions'
      const btn = document.createElement('button')
      if (u.relation === 'friend') {
        btn.textContent = t('Друзья')
        btn.disabled = true
      } else if (u.relation === 'pending_out') {
        btn.textContent = t('Ожидание')
        btn.disabled = true
      } else if (u.relation === 'pending_in') {
        btn.className = 'primary'
        btn.textContent = t('Принять')
        btn.onclick = async () => {
          btn.disabled = true
          await account.friendsRespond(u.id, 'accept')
          u.relation = 'friend'
          await refreshFriends()
        }
      } else {
        btn.className = 'primary'
        btn.textContent = t('Добавить')
        btn.onclick = async () => {
          btn.disabled = true
          const res = await account.friendsRequest(u.id).catch(() => null)
          u.relation = res?.relation || 'pending_out'
          btn.textContent =
            u.relation === 'friend' ? t('Друзья') : t('Ожидание')
          btn.className = ''
          refreshFriends()
        }
      }
      actions.append(btn)
      card.append(actions)
      searchEl.append(card)
    }
    return
  }

  lastSearchSig = ''
  searchEl.hidden = true
  listEl.hidden = friendsSubTab !== 'list'
  reqsEl.hidden = friendsSubTab !== 'reqs'

  const sortedFriends = [...friendsState.friends].sort(
    (a, b) =>
      Number(Boolean(b.online)) - Number(Boolean(a.online)) ||
      Number(Boolean(b.game)) - Number(Boolean(a.game)) ||
      a.nickname.localeCompare(b.nickname),
  )

  // Render friends list (FLIP reorder & update in-place unless opening tab or friend set changed)
  const nextFriendsSig = JSON.stringify(sortedFriends)
  const nextFriendsIdsSig = sortedFriends.map((f) => f.id).join(',')
  const existingMap = new Map(
    [...listEl.children]
      .filter((c) => c.dataset?.id)
      .map((c) => [c.dataset.id, c]),
  )
  const sameFriendSet =
    sortedFriends.length === existingMap.size &&
    sortedFriends.length > 0 &&
    sortedFriends.every((f) => existingMap.has(f.id))

  if (!sameFriendSet || animateFriendsOnce) {
    const withAnim = animateFriendsOnce || !sameFriendSet
    animateFriendsOnce = false
    lastFriendsSig = nextFriendsSig
    lastFriendsIdsSig = nextFriendsIdsSig
    listEl.replaceChildren()
    if (!sortedFriends.length) {
      listEl.innerHTML = `<p class="friends-empty">${t('Пока нет друзей. Найдите игроков через поиск сверху!')}</p>`
    } else {
      for (let i = 0; i < sortedFriends.length; i++) {
        const f = sortedFriends[i]
        const card = document.createElement('div')
        card.className = withAnim ? 'friend-card enter' : 'friend-card'
        card.dataset.id = f.id
        if (withAnim) card.style.setProperty('--delay', Math.min(i, 10) * 32 + 'ms')
        card.append(avatarNode(f.id, f.avatarAt))
        card.dataset.online = String(f.online)
        const info = document.createElement('div')
        info.className = 'friend-info'
        const name = document.createElement('div')
        name.className = 'friend-name'
        name.textContent = f.nickname
        if (f.verified) name.append(catBadge())
        const status = document.createElement('div')
        status.className = `friend-status ${f.online ? 'playing' : ''}`
        status.textContent = f.online
          ? f.game
            ? `${t('Играет в')} ${f.game}`
            : t('В сети')
          : lastSeen(f.lastSeen)
        info.append(name, status)
        card.append(info)

        const actions = document.createElement('div')
        actions.className = 'friend-actions'
        if (f.online && f.room) {
          const joinBtn = document.createElement('button')
          joinBtn.className = 'primary join-btn'
          joinBtn.disabled = !f.canJoin
          joinBtn.textContent = f.canJoin
            ? t('Присоединиться')
            : t('Комната заполнена')
          joinBtn.onclick = () => {
            const u = new URL(location.href)
            u.searchParams.set('room', f.room)
            history.replaceState(
              history.state,
              '',
              u.pathname + u.search + u.hash,
            )
            go('play', gameKeyFromName(f.game))
          }
          actions.append(joinBtn)
        }
        const rmBtn = document.createElement('button')
        rmBtn.className = 'danger'
        rmBtn.textContent = t('Удалить')
        rmBtn.onclick = async () => {
          rmBtn.disabled = true
          card.classList.add('removing')
          await Promise.all([
            account.friendsRemove(f.id).catch(() => {}),
            new Promise((r) => setTimeout(r, 180)),
          ])
          await refreshFriends()
        }
        actions.append(rmBtn)
        card.append(actions)
        listEl.append(card)
      }
    }
  } else if (nextFriendsSig !== lastFriendsSig || sortedFriends.some(f => !f.online)) {
    lastFriendsSig = nextFriendsSig
    const orderChanged = nextFriendsIdsSig !== lastFriendsIdsSig
    lastFriendsIdsSig = nextFriendsIdsSig
    for (const f of sortedFriends) {
      const card = existingMap.get(f.id)
      if (!card) continue
      card.dataset.online = String(f.online)
      const status = card.querySelector('.friend-status')
      if (status) {
        status.className = `friend-status ${f.online ? 'playing' : ''}`
        status.textContent = f.online
          ? f.game
            ? `${t('Играет в')} ${f.game}`
            : t('В сети')
          : lastSeen(f.lastSeen)
      }
      const actions = card.querySelector('.friend-actions')
      if (!actions) continue
      let joinBtn = actions.querySelector('.join-btn')
      if (f.online && f.room) {
        if (!joinBtn) {
          joinBtn = document.createElement('button')
          joinBtn.className = 'primary join-btn'
          actions.prepend(joinBtn)
        }
        joinBtn.disabled = !f.canJoin
        joinBtn.textContent = f.canJoin
          ? t('Присоединиться')
          : t('Комната заполнена')
        joinBtn.onclick = () => {
          const u = new URL(location.href)
          u.searchParams.set('room', f.room)
          history.replaceState(
            history.state,
            '',
            u.pathname + u.search + u.hash,
          )
          go('play', gameKeyFromName(f.game))
        }
      } else if (joinBtn) {
        joinBtn.remove()
      }
    }
    if (orderChanged) {
      flipReorder(
        listEl,
        sortedFriends.map((f) => existingMap.get(f.id)).filter(Boolean),
      )
    }
  }

  // Render requests list
  const nextReqsSig = JSON.stringify([
    friendsState.incoming,
    friendsState.outgoing,
  ])
  if (animateReqsOnce || nextReqsSig !== lastReqsSig) {
    const withAnim = animateReqsOnce || nextReqsSig !== lastReqsSig
    animateReqsOnce = false
    lastReqsSig = nextReqsSig
    reqsEl.replaceChildren()
    if (!friendsState.incoming.length && !friendsState.outgoing.length) {
      reqsEl.innerHTML = `<p class="friends-empty">${t('Нет входящих запросов в друзья.')}</p>`
      return
    }
    if (friendsState.incoming.length) {
      const lbl = document.createElement('div')
      lbl.className = 'friends-section-label'
      lbl.textContent = t('Входящие запросы')
      reqsEl.append(lbl)
      for (let i = 0; i < friendsState.incoming.length; i++) {
        const r = friendsState.incoming[i]
        const card = document.createElement('div')
        card.className = withAnim ? 'friend-card enter' : 'friend-card'
        card.style.setProperty('--delay', Math.min(i, 10) * 32 + 'ms')
        card.append(avatarNode(r.id, r.avatarAt))
        const info = document.createElement('div')
        info.className = 'friend-info'
        const name = document.createElement('div')
        name.className = 'friend-name'
        name.textContent = r.nickname
        if (r.verified) name.append(catBadge())
        info.append(name)
        card.append(info)

        const actions = document.createElement('div')
        actions.className = 'friend-actions'
        const acc = document.createElement('button')
        acc.className = 'primary'
        acc.textContent = t('Принять')
        acc.onclick = async () => {
          acc.disabled = true
          card.classList.add('removing')
          await Promise.all([
            account.friendsRespond(r.id, 'accept').catch(() => {}),
            new Promise((r) => setTimeout(r, 180)),
          ])
          await refreshFriends()
        }
        const dec = document.createElement('button')
        dec.className = 'danger'
        dec.textContent = t('Отклонить')
        dec.onclick = async () => {
          dec.disabled = true
          card.classList.add('removing')
          await Promise.all([
            account.friendsRespond(r.id, 'decline').catch(() => {}),
            new Promise((r) => setTimeout(r, 180)),
          ])
          await refreshFriends()
        }
        actions.append(acc, dec)
        card.append(actions)
        reqsEl.append(card)
      }
    }
    if (friendsState.outgoing.length) {
      const lbl = document.createElement('div')
      lbl.className = 'friends-section-label'
      lbl.textContent = t('Исходящие запросы')
      reqsEl.append(lbl)
      for (let i = 0; i < friendsState.outgoing.length; i++) {
        const r = friendsState.outgoing[i]
        const card = document.createElement('div')
        card.className = withAnim ? 'friend-card enter' : 'friend-card'
        card.style.setProperty('--delay', Math.min(i, 10) * 32 + 'ms')
        card.append(avatarNode(r.id, r.avatarAt))
        const info = document.createElement('div')
        info.className = 'friend-info'
        const name = document.createElement('div')
        name.className = 'friend-name'
        name.textContent = r.nickname
        if (r.verified) name.append(catBadge())
        info.append(name)
        card.append(info)

        const actions = document.createElement('div')
        actions.className = 'friend-actions'
        const cancel = document.createElement('button')
        cancel.textContent = t('Ожидание')
        cancel.onclick = async () => {
          cancel.disabled = true
          card.classList.add('removing')
          await Promise.all([
            account.friendsRemove(r.id).catch(() => {}),
            new Promise((r) => setTimeout(r, 180)),
          ])
          await refreshFriends()
        }
        actions.append(cancel)
        card.append(actions)
        reqsEl.append(card)
      }
    }
  }
}

async function refreshFriends() {
  try {
    friendsState = await account.friendsList()
  } catch {
    // Ignore offline errors.
  }
  updateFriendBadges()
  if (route === 'friends') renderFriendsView()
}

$('#frTabList').onclick = () => {
  friendsSubTab = 'list'
  animateFriendsOnce = true
  renderFriendsView()
}
$('#frTabReqs').onclick = () => {
  friendsSubTab = 'reqs'
  animateReqsOnce = true
  renderFriendsView()
}
const searchBox = $('.friends-search')
const searchInput = $('#friendSearch')
const searchClear = $('#friendSearchClear')
const searchVeil = $('#friendsSearchVeil')
const searchDock = $('#friendsSearchDock')
const searchDockInput = $('#friendSearchDockInput')
const searchDockClear = $('#friendSearchDockClear')
function resetViewportScroll() {
  if (window.scrollX || window.scrollY) window.scrollTo(0, 0)
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0
  $('#app').scrollTop = 0
}
function mountMobileDock({
  sourceBox,
  sourceInput,
  dock,
  dockInput,
  veil,
  onSync,
  onSubmit,
}) {
  let closeTimer = null
  let opened = false
  const fitDock = watchEditor(dock, () => {
    resetViewportScroll()
  })
  function shouldUseDock() {
    return (
      navigator.maxTouchPoints > 0 &&
      (window.innerWidth < 960 ||
        window.innerHeight < 520 ||
        matchMedia('(pointer: coarse)').matches)
    )
  }
  function closeDock() {
    if (!opened) return
    opened = false
    clearTimeout(closeTimer)
    dock.classList.remove('open')
    if (veil) veil.hidden = true
    resetViewportScroll()
    setTimeout(resetViewportScroll, 60)
    setTimeout(resetViewportScroll, 220)
    closeTimer = setTimeout(() => {
      if (!opened) dock.hidden = true
    }, 220)
  }
  function openDock() {
    if (!shouldUseDock()) return
    if (opened) {
      dockInput.focus({ preventScroll: true })
      return
    }
    clearTimeout(closeTimer)
    opened = true
    dock.classList.remove('open')
    dockInput.value = sourceInput.value
    dockInput.placeholder = sourceInput.placeholder
    onSync?.()
    dock.hidden = false
    if (veil) veil.hidden = false
    fitDock()
    void dock.offsetWidth
    dockInput.focus({ preventScroll: true })
    const len = dockInput.value.length
    try {
      dockInput.setSelectionRange(len, len)
    } catch {
      // Ignore selection error for non-text inputs.
    }
    requestAnimationFrame(() => {
      if (!opened) return
      fitDock()
      dock.classList.add('open')
    })
    requestAnimationFrame(resetViewportScroll)
    setTimeout(resetViewportScroll, 60)
  }
  sourceInput.addEventListener('click', () => {
    if (shouldUseDock()) openDock()
  })
  sourceInput.addEventListener('focus', () => {
    if (shouldUseDock()) openDock()
  })
  dock.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') && document.activeElement === dockInput)
      e.preventDefault()
  })
  dockInput.addEventListener('input', () => {
    sourceInput.value = dockInput.value
    sourceInput.dispatchEvent(new Event('input'))
    dockInput.value = sourceInput.value
    onSync?.()
  })
  dockInput.addEventListener('blur', () => {
    setTimeout(() => {
      if (document.activeElement !== dockInput) closeDock()
    }, 30)
  })
  if (veil) {
    veil.addEventListener('click', () => {
      dockInput.blur()
      closeDock()
    })
  }
  dock.addEventListener('submit', (e) => {
    e.preventDefault()
    sourceInput.value = dockInput.value
    dockInput.blur()
    closeDock()
    onSubmit?.()
  })
  return { openDock, closeDock, fitDock }
}
mountMobileDock({
  sourceBox: searchBox,
  sourceInput: searchInput,
  dock: searchDock,
  dockInput: searchDockInput,
  veil: searchVeil,
  onSync: () => {
    searchDockClear.hidden = !searchDockInput.value
  },
  onSubmit: () => searchBox.requestSubmit(),
})
searchDockClear.onclick = () => {
  searchDockInput.value = ''
  searchDockClear.hidden = true
  searchInput.value = ''
  searchClear.hidden = true
  friendsSearchResults = []
  renderFriendsView()
}
searchBox.onsubmit = async (e) => {
  e.preventDefault()
  const q = searchInput.value.trim()
  clearTimeout(searchTimer)
  if (q) {
    try {
      const res = await account.friendsSearch(q)
      friendsSearchResults = res.results || []
    } catch {
      friendsSearchResults = []
    }
    renderFriendsView()
  }
  searchInput.blur()
}
searchClear.onclick = () => {
  searchInput.value = ''
  searchClear.hidden = true
  friendsSearchResults = []
  renderFriendsView()
}
searchInput.oninput = (e) => {
  searchClear.hidden = !e.target.value
  const q = e.target.value.trim()
  clearTimeout(searchTimer)
  if (!q) {
    friendsSearchResults = []
    renderFriendsView()
    return
  }
  searchTimer = setTimeout(async () => {
    try {
      const res = await account.friendsSearch(q)
      friendsSearchResults = res.results || []
    } catch {
      friendsSearchResults = []
    }
    renderFriendsView()
  }, 240)
}

setInterval(() => {
  if (!document.hidden && route !== 'play') refreshFriends()
}, 4000)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && route !== 'play') refreshFriends()
})
window.addEventListener('focus', () => {
  if (!document.hidden && route !== 'play') refreshFriends()
})

$('#googleSignIn').onclick = () => {
  if (account.getState().crazyGames || googleBusy) return
  setTransferFeedback('')
  googleBusy = true
  renderAccountUi()
  account
    .signInGoogle()
    .then(() => {
      setTransferFeedback(t('Прогресс синхронизирован!'), false)
    })
    .catch((err) => {
      if (err?.code !== 'cancelled') {
        setTransferFeedback(t('Не удалось войти'), true)
      }
    })
    .finally(() => {
      googleBusy = false
      renderAccountUi()
    })
}

$('#cgSignIn').onclick = async () => {
  setTransferFeedback('')
  try {
    await account.signInCrazyGames()
    setTransferFeedback(t('Прогресс синхронизирован!'), false)
  } catch {
    setTransferFeedback(t('Не удалось войти'), true)
  }
}

$('#accountSignOut').onclick = async () => {
  setTransferFeedback('')
  activeTransferCode = ''
  updateTransferTimer()
  try {
    await account.signOut()
  } catch {
    setTransferFeedback(t('Не удалось войти'), true)
  }
}

$('#transferCreate').onclick = async () => {
  setTransferFeedback('')
  const btn = $('#transferCreate')
  btn.disabled = true
  try {
    const res = await account.createTransferCode()
    activeTransferCode = res.code
    activeTransferExpires = new Date(res.expiresAt).getTime()
    updateTransferTimer()
  } catch (err) {
    setTransferFeedback(
      err.code === 'slow' ? t('Слишком много попыток') : t('Офлайн'),
      true,
    )
  } finally {
    btn.disabled = false
  }
}

$('#transferCopy').onclick = async () => {
  if (!activeTransferCode) return
  try {
    await navigator.clipboard.writeText(activeTransferCode)
    const btn = $('#transferCopy')
    btn.textContent = t('Скопировано')
    setTimeout(() => {
      btn.textContent = t('Скопировать')
    }, 1500)
  } catch {
    // Clipboard blocked; code is selectable.
  }
}

$('#transferInput').oninput = (e) => {
  const clean = e.target.value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8)
  e.target.value = clean.length > 4 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : clean
  setTransferFeedback('')
}

const transferBox = $('#transferForm')
const transferInputEl = $('#transferInput')
const transferVeil = $('#transferVeil')
const transferDock = $('#transferDock')
const transferDockInput = $('#transferDockInput')
const transferDockRedeem = $('#transferDockRedeem')
mountMobileDock({
  sourceBox: transferBox,
  sourceInput: transferInputEl,
  dock: transferDock,
  dockInput: transferDockInput,
  veil: transferVeil,
  onSync: () => {
    transferDockRedeem.textContent = $('#transferRedeem').textContent
  },
  onSubmit: () => transferBox.requestSubmit(),
})
$('#transferForm').onsubmit = async (e) => {
  if (navigator.maxTouchPoints) transferInputEl.blur()
  e.preventDefault()
  const code = $('#transferInput').value.trim()
  if (code.replace(/[^A-Z0-9]/gi, '').length !== 8) {
    setTransferFeedback(t('Неверный или истёкший код'), true)
    return
  }
  const btn = $('#transferRedeem')
  btn.disabled = true
  setTransferFeedback('')
  try {
    const res = await account.redeemTransferCode(code)
    $('#transferInput').value = ''
    setTransferFeedback(
      res.linked ? t('Аккаунт привязан!') : t('Прогресс синхронизирован!'),
      false,
    )
  } catch (err) {
    if (err.code !== 'cancelled') {
      setTransferFeedback(
        err.code === 'slow'
          ? t('Слишком много попыток')
          : t('Неверный или истёкший код'),
        true,
      )
    }
  } finally {
    btn.disabled = false
  }
}
for (let i = 0; i < 23; i++) {
  const particle = document.createElement('i')
  particle.style.cssText = `left:${(i * 59) % 99}%;top:${((i * 31) % 81) + 12}%;animation-delay:-${i * 0.71}s`
  $('#stars').append(particle)
}

navigate(current())
import('./stage.js')
