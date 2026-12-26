import { winTokens } from '../../server/hunt-economy.js'
import { t } from '../i18n.js'
import { minimap } from './minimap.js'
import { getPlan } from './layouts.js'
import './hud.css'

const areas = {
  orbit: ['Палуба', 'Мостик', 'Ангар'],
  roofs: ['Крыши', 'Терраса', 'Площадка'],
  villa: ['1 этаж', '2 этаж', 'Двор'],
}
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
    <div class="huntBlur" aria-hidden="true"></div>
    <div class="huntBar">
      <i></i><strong></strong><time></time><i class="parcel"></i><b></b>
    </div>
    <button type="button" class="huntMap"><canvas></canvas><span></span></button>
    <div class="huntPrompt"></div>
    <div class="huntResult" role="status">
      <div class="huntWinnerBar"><strong></strong></div>
      <b hidden><i class="huntToken" aria-hidden="true"></i><span></span></b>
      <span></span><time></time>
    </div>
    <div class="huntActions">
      <button><i></i><span></span><kbd>Q</kbd><b></b></button>
      <button><i></i><span></span><kbd>E</kbd><b></b></button>
    </div>
    <div class="huntWait" hidden><span></span><strong></strong></div>
    <button hidden class="huntSignal" aria-keyshortcuts="F"></button>`
  document.querySelector('#hud').append(root)
  const [, bar, map, hint, result, buttons, countdown, signal] = root.children
  const [icon, role, timer, , count] = bar.children
  const [winnerBar, prize, nextRound, remaining] = result.children
  const winner = winnerBar.firstChild
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  const hearts = document.createElement('span')
  hearts.className = 'huntHearts'
  root.append(hearts)
  const marks = Array.from({ length: 8 }, () => {
    const el = document.createElement('div')
    el.className = 'signalMark'
    el.setAttribute('aria-label', t('Сигнал'))
    el.setAttribute('aria-hidden', 'true')
    root.append(el)
    return el
  })
  const [power, use] = buttons.children
  signal.title = t('Сигнал') + ' (F)'
  signal.setAttribute('aria-label', t('Сигнал'))
  for (const [el, key] of [
    [signal, 'signal'],
    [power, 'power'],
    [use, 'use'],
  ]) {
    el.style.touchAction = 'none'
    el.onpointerdown = (e) => {
      if (e.pointerType !== 'touch' || el.disabled) return
      e.preventDefault()
      action(key)
    }
    el.onclick = (e) => {
      if (e.pointerType !== 'touch' && !e.sourceCapabilities?.firesTouchEvents) action(key)
    }
  }
  const plan = minimap(map)
  let lastSignalDeg = -1
  function button(el, label, cls, cool, blocked) {
    el.firstChild.className = cls
    text(el.children[1], t(label))
    el.disabled = blocked || cool > 0
    text(el.lastChild, cool > 0 ? String(Math.ceil(cool)) : '')
  }
  function update(s, me, tick, beacons, earned) {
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
    const area = areas[s.map][me.z > 16 ? 2 : me.f]
    text(map.lastChild, t(getPlan(s.map).onStairs(me.x, me.z) ? 'Лестница' : area))
    const pins = s.signals || []
    hearts.hidden = !hide
    hearts.classList.toggle('hurt', me.hp === 1)
    root.classList.toggle('signalling', !!pins.length)
    marks.forEach((el, i) => {
      const point = beacons[i]
      el.classList.toggle('visible', !!point)
      el.setAttribute('aria-hidden', String(!point))
      if (point) {
        el.classList.toggle('edge', point[2] != null)
        el.style.setProperty('--dir', (point[2] || 0) + 'rad')
        el.style.left = point[0] + '%'
        el.style.top = point[1] + '%'
      }
    })
    if (!wait) plan.draw(me, s.scan, tick, pins, s.map)
    signal.hidden = !hide || s.phase !== 'seek' || s.silence == null
    signal.disabled = s.signalling != null ? !!s.signalling : !!pins.length
    const signalDeg = Math.round((s.silence ?? 0) * 6)
    if (signalDeg !== lastSignalDeg) {
      lastSignalDeg = signalDeg
      signal.style.setProperty('--remaining', signalDeg + 'deg')
    }

    button(use, hide ? 'Копировать' : 'Удар', hide ? 'wand' : 'club', s.cool, wait || end)
    button(power, hide ? 'Рывок' : 'Радар', hide ? 'dash' : 'radar', s.power, wait || end)
    let msg = notes[s.note] || (!hide && pins.length ? 'Сигнал на карте' : '')
    if (s.scan && s.map !== 'roofs' && s.scan.f !== me.f)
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
    bar.hidden = end
    if (end) hint.hidden = true
    result.classList.toggle('visible', end)
    result.setAttribute('aria-hidden', String(!end))
    if (end) {
      result.classList.toggle('hunters', s.phase === 'hunters')
      result.classList.toggle('props', s.phase === 'props')
      text(winner, t(s.phase === 'hunters' ? 'Охотники победили!' : 'Предметы победили!'))
      prize.hidden = !earned
      text(prize.lastChild, '+' + winTokens + ' ' + t('жетонов'))
      text(nextRound, t(seconds ? 'Новый раунд через' : 'Новый раунд…'))
      remaining.hidden = !seconds
      if (remaining.textContent !== String(seconds)) {
        text(remaining, String(seconds))
        if (motion.matches && seconds)
          remaining.animate([{ scale: '0.76' }, { scale: '1.13', offset: 0.38 }, { scale: '1' }], {
            duration: 320,
            easing: 'ease-out',
          })
      }
    }
  }
  function resetResult() {
    result.classList.remove('visible', 'hunters', 'props')
    result.setAttribute('aria-hidden', 'true')
  }
  function damage(x, y, hp) {
    const label = document.createElement('div')
    label.className = 'huntDamage'
    label.style.left = x + '%'
    label.style.top = y + '%'
    label.textContent = hp ? '−1' : t('Нашли!')
    label.classList.toggle('lostHeart', !!hp)
    root.append(label)
    setTimeout(() => label.remove(), 800)
  }
  return {
    root,
    update,
    damage,
    resetResult,
    toggleMap: () => map.click(),
    collapseMap: plan.collapse,
  }
}
