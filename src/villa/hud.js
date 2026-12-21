import { t } from '../i18n.js'
import { walls, onStairs } from '../../server/villa.js'
import './hud.css'

const notes = {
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
    <div class="huntMap"><canvas width="200" height="348"></canvas><span></span></div>
    <div class="huntPrompt"></div>
    <div class="huntResult" role="status" hidden></div>
    <div class="huntActions">
      <button><i></i><span></span><kbd>Q</kbd><b></b></button>
      <button><i></i><span></span><kbd>E</kbd><b></b></button>
    </div>
    <button class="huntSwap"><i></i><span></span></button>`
  document.querySelector('#hud').append(root)
  const [bar, map, hint, result, buttons, swap] = root.children
  const [icon, role, timer, , count] = bar.children
  const [power, use] = buttons.children
  swap.onclick = () => action('swap')
  power.onclick = () => action('power')
  use.onclick = () => action('use')
  const ctx = map.firstChild.getContext('2d')
  function drawMap(me, scan, tick) {
    ctx.setTransform(4, 0, 0, 4, 100, 201)
    ctx.clearRect(-25, -51, 51, 89)
    ctx.fillStyle = '#618c59'
    ctx.fillRect(-22, 16, 44, 18)
    ctx.fillStyle = '#00dbff'
    ctx.fillRect(-5.5, 21.5, 13, 9)
    ctx.fillStyle = '#79718f'
    ctx.fillRect(-22, -16, 44, 32)
    ctx.fillRect(-22, -48, 44, 32)
    ctx.fillStyle = '#fff'
    for (const [x, z, w, d] of walls)
      ctx.fillRect(x - w / 2, z - d / 2, Math.max(w, 0.65), Math.max(d, 0.65))
    ctx.fillStyle = '#ffcb28'
    for (let i = -16; i < -6; i += 1.5) ctx.fillRect(-3.4, i, 6.8, 1.12)
    function dot(x, z, r, c) {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(x, z, r, 0, Math.PI * 2)
      ctx.fill()
    }
    if (scan) {
      dot(scan.x, scan.z, 4 + Math.sin(tick * 6), '#ff6530bb')
      dot(scan.x, scan.z, 2.4, '#ffb134')
    }
    dot(me.x, me.z, 3, '#29153e')
    dot(me.x, me.z, 2.3, '#52ff6a')
    dot(me.x, me.z, 1.2, '#fff')
  }
  function button(el, label, cls, cool, blocked) {
    el.firstChild.className = cls
    text(el.children[1], t(label))
    el.disabled = blocked || cool > 0
    text(el.lastChild, cool > 0 ? String(Math.ceil(cool)) : '')
  }
  function update(s, me, tick) {
    const hide = Boolean(me.kind),
      wait = s.phase === 'hide' && !hide
    const end = s.phase === 'hunters' || s.phase === 'props'
    const seconds = Math.ceil(s.time)
    swap.hidden = !s.single
    swap.firstChild.className = hide ? '' : 'parcel'
    text(swap.lastChild, t(hide ? 'Искать' : 'Прятаться'))
    icon.className = hide ? 'parcel' : ''
    text(role, t(hide ? 'Предмет' : 'Охотник'))
    text(timer, pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60))
    timer.classList.toggle('urgent', seconds <= 10)
    text(count, String(s.left))
    text(
      map.lastChild,
      t(me.z > 16 ? 'Двор' : onStairs(me.x, me.z) ? 'Лестница' : me.f ? '2 этаж' : '1 этаж'),
    )
    drawMap(me, s.scan, tick)
    button(use, hide ? 'Копировать' : 'Удар', hide ? 'wand' : 'club', s.cool, wait || end)
    button(power, hide ? 'Рывок' : 'Радар', hide ? 'dash' : 'radar', s.power, wait || end)
    let msg = notes[s.note]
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
    hint.hidden = !s.note && !wait && s.phase !== 'hide' && s.time < 68
    result.hidden = !end
    if (end)
      text(
        result,
        t(s.phase === 'hunters' ? 'Охотники победили!' : 'Предметы победили!') + ' · ' + seconds,
      )
  }
  return { root, update }
}
