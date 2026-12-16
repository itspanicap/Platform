import '@fontsource/montserrat/latin-700.css'
import '@fontsource/montserrat/cyrillic-700.css'
import '@fontsource/montserrat/latin-600.css'
import '@fontsource/montserrat/cyrillic-600.css'
import '@fontsource/montserrat/latin-800.css'
const $ = (s) => document.querySelector(s)
const paths = {
  games:
    'M8 5h8q4 0 5 5l1.3 7q.4 4-3.2 2L16 16H8l-3.1 3q-3.6 2-3.2-2L3 10q1-5 5-5ZM6 10.5h4M8 8.5v4M15 11.5h.1M18 9h.1',
  heart:
    'M12 21C9 18 2 14 2 8.5A5.5 5.5 0 0 1 12 5.4 5.5 5.5 0 0 1 22 8.5C22 14 15 18 12 21Z',
  sound: 'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 5.5q6 6.5 0 13',
  mute: 'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
  settings:
    'M10 2h4l.7 2.4 2 .9 2.3-1 2.3 3.5-1.7 2 .1 3.8 1.7 2.2-2.2 3.6-2.6-.8-2 1.1L14 22h-4l-.7-2.3-2-1.1-2.5.8-2.2-3.6 1.7-2.2V10L2.6 8l2.3-3.6 2.4.9 2-.9ZM15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0',
  hanger:
    'M9.6 6.3a2.4 2.4 0 1 1 3.6 2.1Q12 9 12 10.3v1L2.5 17a1.4 1.4 0 0 0 .7 2.6h17.6a1.4 1.4 0 0 0 .7-2.6L12 11.3',
  edit: 'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4',
  back: 'M20 12H4m7-7-7 7 7 7',
  hat: 'M5 14a7 7 0 0 1 14 0M3 14h18v5H3ZM10 6a2 2 0 1 1 4 0',
  shirt: 'M9 4q3 5 6 0l7 4-3 5-2-1v9H7v-9l-2 1-3-5Z',
  glasses: 'M2 10h8v4q-4 6-8 0Zm12 0h8v4q-4 6-8 0Zm-4 2h4M2 10l2-4m18 4-2-4',
  music:
    'M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
}
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
document
  .querySelectorAll('[data-icon]')
  .forEach((b) => b.insertAdjacentHTML('afterbegin', icon(b.dataset.icon)))
const games = [
  ['Throw Treats', 1248],
  ['Neon Drift', 856],
  ['Lava Run', 2134],
  ['Pirate Bay', 643],
  ['Slime Valley', 1572],
]
const liked = new Set(JSON.parse(localStorage.getItem('deck-stars') || '[]'))
let favorites = false
function render() {
  $('#all').ariaPressed = !favorites
  $('#fav').ariaPressed = favorites
  $('h1').textContent = favorites ? 'Избранное' : 'Все игры'
  $('#grid').replaceChildren()
  games.forEach(([title, n], i) => {
    if (favorites && !liked.has(i)) return
    const card = document.createElement('article')
    card.style.setProperty('--delay', i * 55 + 'ms')
    card.innerHTML = `<button class="game"><div class="cover"><img alt="" src="./${i}.webp"></div><strong>${title}</strong><small>${n.toLocaleString('ru-RU')} онлайн</small></button><button class="like" aria-label="В избранное — ${title}" aria-pressed="${liked.has(i)}">${icon('heart')}</button>`
    card.firstChild.onclick = () => {
      document.body.classList.add('loading')
      setTimeout(() => location.assign('./game.html'), 950)
    }
    card.lastChild.onclick = (e) => {
      if (liked.has(i)) liked.delete(i)
      else liked.add(i)
      localStorage.setItem('deck-stars', JSON.stringify([...liked]))
      e.currentTarget.ariaPressed = liked.has(i)
      if (favorites) render()
    }
    $('#grid').append(card)
  })
  if (!$('#grid').children.length)
    $('#grid').innerHTML =
      '<p>Нажмите на сердечко на обложке, чтобы добавить игру в избранное.</p>'
}
addEventListener('pageshow', () => document.body.classList.remove('loading'))
function closet(open) {
  $('#closet').hidden = !open
  $('#catalog').hidden = open
  $('#hanger').hidden = open
  document.body.classList.toggle('dressing', open)
  scrollTo(0, 0)
}
$('#all').onclick = $('#fav').onclick = (e) => {
  favorites = e.currentTarget.id === 'fav'
  closet(false)
  render()
}
$('#hanger').onclick = () => closet(true)
$('#back').onclick = () => closet(false)
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('dialog').open) closet(false)
})
document.querySelectorAll('.categories button').forEach(
  (b, i) =>
    (b.onclick = () => {
      document
        .querySelectorAll('.categories button')
        .forEach((t) => (t.ariaPressed = t === b))
      $('#shelf').innerHTML = i
        ? icon(b.dataset.icon) + 'Скоро здесь появятся новые вещи'
        : icon('hat') + 'Праздничная шапка <small>Надето</small>'
    }),
)
$('.categories button').click()
function audio(toggle) {
  let muted = localStorage.getItem('deck-muted') === 'true'
  if (toggle) localStorage.setItem('deck-muted', (muted = !muted))
  $('#sound').innerHTML = icon(muted ? 'mute' : 'sound')
  $('#sound').ariaPressed = !muted
}
$('#sound').onclick = () => audio(true)
audio(false)
const name = $('#nick span'),
  input = $('form input')
name.textContent = localStorage.getItem('deck-name') || 'Player_01'
$('#nick').onclick = $('#settings').onclick = (e) => {
  input.value = name.textContent
  $('#motion').checked = localStorage.getItem('deck-motion') !== 'false'
  $('dialog').showModal()
  if (e.currentTarget.id === 'nick') input.select()
}
$('#cancel').onclick = () => $('dialog').close()
$('form').onsubmit = (e) => {
  e.preventDefault()
  localStorage.setItem('deck-name', (name.textContent = input.value.trim()))
  localStorage.setItem('deck-motion', $('#motion').checked)
  $('dialog').close()
}
render()
import('./stage.js')
