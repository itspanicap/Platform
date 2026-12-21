import { t } from '../i18n.js'
import { minimap } from './minimap.js'
import { onStairs } from './villa.js'
import './hud.css'

const notes = {
  hit: 'Попадание! Ещё один удар',
  hurt: 'Ранен! Ускорение!',
  found: 'Нашли!',
  miss: 'Здесь пусто',
  near: 'Подойди к предмету',
  copy: 'Облик скопирован',
  caught: 'Тебя нашли! Теперь ты охотник',
  dash: 'Ускорение!',
  scan: 'Цель на карте',
}
const pad = (n) => String(n).padStart(2, '0')
function text(el, value) {
  if (el.textContent !== value) el.textContent = value
}
export function huntHud(action) {
  const root = document.createElement('div')
  root.id = 'huntHud'
  root.hidden = true
  root.innerHTML = `
    <div class="huntBar">
      <i></i><strong></strong><time></time><i class="parcel"></i><b></b>
    </div>
    <button type="button" class="huntMap"><canvas></canvas><span></span></button>
    <div class="huntPrompt"></div>
    <div class="huntResult" role="status" hidden></div>
    <div class="huntActions">
      <button><i></i><span></span><kbd>Q</kbd><b></b></button>
      <button><i></i><span></span><kbd>E</kbd><b></b></button>
    </div>
    <div class="huntWait" hidden><span></span><strong></strong></div>
    <button hidden class="huntSignal" aria-keyshortcuts="F"></button>`
  document.querySelector('#hud').append(root)
  const [bar, map, hint, result, buttons, countdown, signal] = root.children
  const [icon, role, timer, , count] = bar.children
  const hearts = document.createElement('span')
  hearts.className = 'huntHearts'
  bar.append(hearts)
  const alert = document.createElement('div')
  alert.className = 'signalAlert'
  alert.setAttribute('role', 'status')
  root.append(alert)
  const marks = Array.from({ length: 7 }, () => {
    const el = document.createElement('div')
    el.hidden = true
    el.className = 'signalMark'
    el.setAttribute('aria-label',t('Сигнал'))
    root.append(el)
    return el
  })
  const [power, use] = buttons.children
  signal.title = 'F'
  signal.onclick = () => action('signal')
  power.onclick = () => action('power')
  use.onclick = () => action('use')
  const plan = minimap(map)
  function button(el, label, cls, cool, blocked) {
    el.firstChild.className = cls
    text(el.children[1], t(label))
    el.disabled = blocked || cool > 0
    text(el.lastChild, cool > 0 ? String(Math.ceil(cool)) : '')
  }
  function update(s, me, tick, beacons) {
    const hide = Boolean(me.kind),
      wait = s.phase === 'hide' && !hide
    const end = s.phase === 'hunters' || s.phase === 'props'
    const seconds = Math.ceil(s.time)
    root.closest('#game').classList.toggle('huntWaiting', wait)
    countdown.hidden = !wait
    if (wait) {
      text(countdown.firstChild, t('Предметы прячутся…'))
      text(countdown.lastChild, String(seconds))
      countdown.lastChild.style.transform =
        'scale(' + (1 + 0.18 * Math.max(0, 1 - 5 * (seconds - s.time)) ** 2) + ')'
    }
    icon.className = hide ? 'parcel' : ''
    text(role, t(hide ? 'Предмет' : 'Охотник'))
    text(timer, pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60))
    timer.classList.toggle('urgent', seconds <= 10)
    text(count, String(s.left))
    text(
      map.lastChild,
      t(me.z > 16 ? 'Двор' : onStairs(me.x, me.z) ? 'Лестница' : me.f ? '2 этаж' : '1 этаж'),
    )
    const pins = s.signals || []
    hearts.hidden = !hide
    hearts.classList.toggle('hurt',me.hp===1)
    alert.hidden = !pins.length
    const nearest = pins.reduce(
      (best, p) =>
        !best || Math.hypot(me.x - p.x, me.z - p.z) < Math.hypot(me.x - best.x, me.z - best.z)
          ? p
          : best,
      null,
    )
    if (nearest)
      text(
        alert,
        hide
          ? t('Сигнал отправлен')
          : t('Сигнал') + ' · ' + t(nearest.z > 16 ? 'Двор' : nearest.f ? '2 этаж' : '1 этаж'),
      )
    root.classList.toggle('signalling', !!pins.length)
    marks.forEach((el, i) => {
      const point = beacons[i]
      el.hidden = !point
      if (!el.hidden) {
        el.classList.toggle('edge',point[2]!=null)
        el.style.setProperty('--dir',(point[2]||0)+'rad')
        el.style.left = point[0] + '%'
        el.style.top = point[1] + '%'
      }
    })
    if (!wait) plan.draw(me, s.scan, tick, pins)
    signal.hidden = pins.length > 0 || !hide || s.phase !== 'seek' || s.silence == null
    signal.disabled = !!pins.length
    text(
      signal,
      pins.length ? t('Сигнал отправлен') : t('Сигнал') + ' · ' + pad(Math.ceil(s.silence)),
    )

    button(use, hide ? 'Копировать' : 'Удар', hide ? 'wand' : 'club', s.cool, wait || end)
    button(power, hide ? 'Рывок' : 'Радар', hide ? 'dash' : 'radar', s.power, wait || end)
    let msg = notes[s.note] || (!hide && pins.length ? 'Сигнал на карте' : '')
    if (s.scan && s.scan.f !== me.f)
      msg = s.scan.f ? 'Цель наверху · Иди к лестнице' : 'Цель внизу · Иди к лестнице'
    if (!msg)
      msg = wait
        ? 'Предметы прячутся…'
        : hide
          ? 'Копируй предметы и прячься'
          : 'Ищи предметы и бей дубиной'
    text(hint, t(msg))
    hint.classList.toggle('notice', !!s.note)
    hint.hidden =
      (!pins.length || hide) &&
      !s.note &&
      !wait &&
      s.phase !== 'hide' &&
      s.time < s.seekDuration - 7
    result.hidden = !end
    if (end)
      text(
        result,
        t(s.phase === 'hunters' ? 'Охотники победили!' : 'Предметы победили!') + ' · ' + seconds,
      )
  }
  function damage(x, y, hp) {
    const label = document.createElement('div')
    label.className = 'huntDamage'
    label.style.left = x + '%'
    label.style.top = y + '%'
    label.textContent = hp ? '−1' : t('Нашли!')
    label.classList.toggle('lostHeart',!!hp)
    root.append(label)
    setTimeout(() => label.remove(), 800)
  }
  return { root, update, damage, toggleMap: () => map.click(), collapseMap: plan.collapse }
}
