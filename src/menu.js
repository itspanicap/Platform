import { scrollPane } from './scroll.js'
import '@fontsource-variable/nunito'
import { setupDisplay } from './display'
const $ = (s) => document.querySelector(s)
const paths = {
  games:
    'M7 4.5Q12 3.6 17 4.5C20 5 21.4 7.7 22.5 15.4C23.2 20.8 19.7 21.8 16.9 18.4L15.6 17H8.4L7.1 18.4C4.3 21.8.8 20.8 1.5 15.4C2.6 7.7 4 5 7 4.5ZM5 10a1 1 0 0 0 0 2h1v1a1 1 0 0 0 2 0v-1h1a1 1 0 0 0 0-2H8V9a1 1 0 0 0-2 0v1Zm9 2a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 0 0-2.6 0m3-3a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 0 0-2.6 0',
  heart:
    'M12 6C6.4.1-.8 6.1 2.9 13.2 4.4 16.2 9.8 20.6 12 20.6S19.6 16.2 21.1 13.2C24.8 6.1 17.6.1 12 6Z',
  sound:
    'M6 8Q1.7 7.7 2 12T6 16L10 19Q13 21 13 17V7Q13 3 10 5ZM16 9Q18.7 12 16 15M19.5 6Q25 12 19.5 18',
  mute: 'M6 8Q1.7 7.7 2 12T6 16L10 19Q13 21 13 17V7Q13 3 10 5ZM17 10L21 14M17 14L21 10',
  expand:
    'M4 9V7Q4 4 7 4H9M15 4H17Q20 4 20 7V9M20 15V17Q20 20 17 20H15M9 20H7Q4 20 4 17V15',
  shrink:
    'M9 4V6Q9 9 6 9H4M15 4V6Q15 9 18 9H20M4 15H6Q9 15 9 18V20M15 20V18Q15 15 18 15H20',
  hanger:
    'M9.5 6.4C9.5 2.6 15 2.8 14.6 6.5 14.4 8.6 12 8.2 12 10.5V11M12 11L3.6 16C1 17.6 1.7 20 4.7 20H19.3C22.3 20 23 17.6 20.4 16Z',
  edit: 'M3 15L13.4 4.6l6 6L9 21l-5.2 1A1.5 1.5 0 0 1 2 20.2ZM14.8 3.2l1-1q2.1-2.1 4.3 0l1.7 1.7q2.1 2.2 0 4.3l-1 1Z',
  back: 'M20 12H4m7-7-6 6q-1 1 0 2l6 6',
  hat: 'M5 14a7 7 0 0 1 14 0M5 14h14q2 0 2 2v1q0 2-2 2H5q-2 0-2-2v-1q0-2 2-2ZM10 6a2 2 0 1 1 4 0',
  shirt:
    'M9 4q3 5 6 0l6 3q2 1 0 4l-1 2-3-1v7q0 2-2 2H9q-2 0-2-2v-7l-3 1-1-2Q1 8 3 7Z',
  glasses: 'M2 10h8v4q-4 6-8 0Zm12 0h8v4q-4 6-8 0Zm-4 2h4M2 10l2-4m18 4-2-4',
  play: 'M6 5Q6 1 10 3L21 10Q24 12 21 14L10 21Q6 23 6 19Z',
}
const icon = (k) =>
  `<svg class="${k}" aria-hidden="true" viewBox="0 0 24 24"><path fill-rule="evenodd" d="${paths[k]}"/></svg>`
document
  .querySelectorAll('[data-icon]')
  .forEach((b) => b.insertAdjacentHTML('afterbegin', icon(b.dataset.icon)))
setupDisplay()
document.addEventListener('fullscreenchange', () => {
  $('#expand').innerHTML = icon(
    document.fullscreenElement ? 'shrink' : 'expand',
  )
})
const games = [
  ['Throw Treats', 1248],
  ['Neon Drift', 856],
  ['Lava Run', 2134],
  ['Pirate Bay', 643],
  ['Slime Valley', 1572],
]
const liked = new Set(JSON.parse(localStorage.getItem('deck-stars') || '[]'))
const catalog = $('#catalog'),
  grid = $('#grid'),
  lobby = $('#lobby'),
  game = $('#game')

const resetCatalog = scrollPane(catalog)
const closet = $('#closet')
const resetCloset = scrollPane(closet)
function render(favorites) {
  resetCatalog()
  $('#all').ariaPressed = !favorites
  $('#fav').ariaPressed = favorites
  $('nav').classList.toggle('favorites', favorites)
  $('h1').textContent = favorites ? 'Избранное' : 'Все игры'
  $('h1').dataset.count = favorites ? liked.size : games.length
  grid.replaceChildren()
  games.forEach(([title, n], i) => {
    if (favorites && !liked.has(i)) return
    const card = document.createElement('article')
    card.style.setProperty('--delay', grid.childElementCount * 55 + 'ms')
    card.innerHTML = `<button class="game"><div class="cover"><img alt="" draggable="false" src="./${i}.webp">${icon('play')}</div><strong>${title}</strong><small>${n.toLocaleString('ru-RU')} онлайн</small></button><button class="like" aria-label="В избранное — ${title}" aria-pressed="${liked.has(i)}">${icon('heart')}</button>`
    card.firstChild.onclick = () => go('play')
    card.lastChild.onclick = (e) => {
      if (liked.has(i)) liked.delete(i)
      else liked.add(i)
      localStorage.setItem('deck-stars', JSON.stringify([...liked]))
      e.currentTarget.ariaPressed = liked.has(i)
      if (favorites) render(true)
    }
    grid.append(card)
  })
  if (!grid.children.length)
    grid.innerHTML =
      '<p>Нажмите на сердечко на обложке, чтобы добавить игру в избранное.</p>'
}
const delay = (ms) => new Promise((r) => setTimeout(r, ms))
let route = '',
  moduleGame,
  transition = 0
function go(next) {
  if (next === route) return
  history.pushState({ from: route }, '', next ? '#' + next : location.pathname)
  navigate(next)
}
async function navigate(next) {
  const ticket = ++transition
  const previous = route
  route = next
  closeProfile(false)
  if (next === 'play' || previous === 'play') {
    document.body.classList.add('loading')
    lobby.inert = game.inert = true
    await delay(330)
    if (ticket !== transition) return
    try {
      if (next === 'play') {
        moduleGame = await import('./main.js')
        if (ticket !== transition) return
        game.hidden = false
        lobby.hidden = true
        moduleGame.setPlaying(true)
        await delay(560)
      } else {
        moduleGame?.setPlaying(false)
        game.hidden = true
        lobby.hidden = false
        audio()
      }
    } catch (error) {
      console.error(error)
      game.hidden = true
      lobby.hidden = false
      history.replaceState(null, '', location.pathname)
      next = route = ''
      alert(
        'Не удалось запустить игру. Проверьте подключение и поддержку WebGL 2.',
      )
    }
    if (ticket !== transition) return
    lobby.inert = game.inert = false
    document.body.classList.remove('loading')
  }
  if (next === 'play') return
  resetCatalog()
  resetCloset()
  const dressing = next === 'wardrobe'
  $('#editor').hidden = true
  $('#closet').hidden = !dressing
  catalog.hidden = dressing
  $('#hanger').hidden = dressing
  lobby.classList.toggle('dressing', dressing)
  if (
    !dressing &&
    (!grid.children.length ||
      ($('#fav').ariaPressed === 'true') !== (next === 'favorites'))
  ) {
    catalog.scrollTop = 0
    render(next === 'favorites')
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
$('#fav').onclick = () => go('favorites')
$('#hanger').onclick = () => go('wardrobe')
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  if (!$('#profile').hidden) closeProfile()
  else if (!$('#editor').hidden) $('#done').click()
  else if (route === 'wardrobe') back()
})
const shelf = $('#shelf')
const chosen = [-1, -1, -1]
document.querySelectorAll('.categories button').forEach((category, index) => {
  category.onclick = () => {
    document
      .querySelectorAll('.categories button')
      .forEach((t) => (t.ariaPressed = t === category))
    resetCloset()
    closet.scrollTop = 0
    shelf.replaceChildren()
    for (let i = 0; i < 20; i++) {
      const slot = document.createElement('button')
      slot.setAttribute(
        'aria-label',
        category.textContent.trim() + ', ячейка ' + (i + 1),
      )
      slot.ariaPressed = chosen[index] === i
      slot.style.setProperty('--delay', Math.min(i, 10) * 23 + 'ms')
      slot.onclick = () => {
        const selected = chosen[index] === i
        shelf
          .querySelector('[aria-pressed=true]')
          ?.setAttribute('aria-pressed', false)
        chosen[index] = selected ? -1 : i
        slot.ariaPressed = !selected
      }
      shelf.append(slot)
    }
  }
})
$('.categories button').click()
function audio(toggle) {
  let muted = localStorage.getItem('deck-muted') === 'true'
  if (toggle) localStorage.setItem('deck-muted', (muted = !muted))
  $('#sound').innerHTML = icon(muted ? 'mute' : 'sound')
  $('#sound').ariaPressed = !muted
}
$('#sound').onclick = () => audio(true)
audio()
const name = $('#nick span'),
  input = $('form input')
name.textContent = localStorage.getItem('deck-name') || 'Player_01'
const panel = $('#profile')
let closing = false
function showPanel(exit) {
  if (!panel.hidden) return
  $('#leave').hidden = !exit
  $('form').hidden = exit
  $('#profile dialog').setAttribute(
    'aria-label',
    exit ? 'Выйти из игры?' : 'Сменить никнейм',
  )
  panel.hidden = false
  lobby.inert = game.inert = true
  if (exit) {
    moduleGame.setPlaying(false)
    $('#stay').focus()
  } else {
    input.value = name.textContent
    input.focus()
    input.select()
  }
}
$('#nick').onclick = () => showPanel(false)
$('#home').onclick = () => showPanel(true)
async function closeProfile(resume = true) {
  if (panel.hidden || closing) return
  closing = true
  const exit = !$('#leave').hidden
  panel.classList.add('closing')
  await delay(matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220)
  panel.hidden = true
  panel.classList.remove('closing')
  closing = false
  lobby.inert = game.inert = false
  if (exit && resume && route === 'play') moduleGame.setPlaying(true)
  if (resume) $(exit ? '#home' : '#nick').focus({ preventScroll: true })
}
$('#exit').onclick = async () => {
  await closeProfile(false)
  if (route === 'play') back()
}
$('#cancel').onclick = $('#stay').onclick = () => closeProfile()
panel.onclick = (e) => {
  if (e.target === panel) closeProfile()
}
$('form').onsubmit = (e) => {
  e.preventDefault()
  localStorage.setItem('deck-name', (name.textContent = input.value.trim()))
  closeProfile()
}
for (let i = 0; i < 23; i++) {
  const particle = document.createElement('i')
  particle.style.cssText = `left:${(i * 59) % 99}%;top:${((i * 31) % 81) + 12}%;animation-delay:-${i * 0.71}s`
  $('#stars').append(particle)
}

const settings = JSON.parse(localStorage.getItem('rick-preview') || '{}')
const defaults = {}
function publish() {
  localStorage.setItem('rick-preview', JSON.stringify(settings))
  window.rickPreview = settings
}
for (const [key, title, min, max] of [
  ['arms', 'Длина рук', 75, 135],
  ['legs', 'Длина ног', 75, 135],
  ['armAngle', 'Развод рук', -12, 40],
  ['legAngle', 'Развод ног', -4, 24],
  ['armWidth', 'Толщина рук', 75, 130],
  ['legWidth', 'Толщина ног', 75, 115],
  ['torso', 'Высота торса', 80, 120],
  ['head', 'Голова', 80, 115],
]) {
  const angle = min < 0
  defaults[key] = angle ? 0 : 100
  const label = document.createElement('label')
  label.innerHTML =
    title +
    '<output></output><input type="range" min="' +
    min +
    '" max="' +
    max +
    '">'
  const slider = label.querySelector('input')
  slider.value = settings[key] ?? defaults[key]
  slider.oninput = () => {
    settings[key] = Number(slider.value)
    label.querySelector('output').textContent =
      slider.value + (angle ? '°' : '%')
    publish()
  }
  slider.oninput()
  slider.dataset.key = key
  $('#sliders').append(label)
}
$('#reset').onclick = () =>
  document.querySelectorAll('#sliders input').forEach((el) => {
    el.value = defaults[el.dataset.key]
    el.oninput()
  })
$('#tune').onclick = () => {
  closet.hidden = true
  $('#editor').hidden = false
}
$('#done').onclick = () => {
  closet.hidden = false
  $('#editor').hidden = true
}
navigate(current())
import('./stage.js')
