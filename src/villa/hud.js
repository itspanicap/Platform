import { t } from '../i18n.js'
import { stairs, walls, furniture } from '../../server/villa.js'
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
    <div class="huntMap"><canvas width="336" height="240"></canvas><span></span></div>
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
    ctx.setTransform(12, 0, 0, 12, 168, 120)
    ctx.clearRect(-14, -10, 28, 20)
    ctx.fillStyle = '#504f68'
    for (const [, x, z, w, d] of furniture[me.f]) ctx.fillRect(x - w / 2, z - d / 2, w, d)
    ctx.fillStyle = '#d9dbff'
    for (const [x, z, w, d] of walls) ctx.fillRect(x - w / 2, z - d / 2, w, d)
    for (const x of stairs) {
      ctx.fillStyle = '#63f7ef'
      for (let j = -1; j < 2; j++) ctx.fillRect(x - 0.92, j * 0.62 - 0.15, 1.84, 0.3)
    }
    function dot(x, z, r, c) {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(x, z, r, 0, Math.PI * 2)
      ctx.fill()
    }
    if (scan) {
      const x = scan.f === me.f ? scan.x : me.x < 0 ? -10 : 10,
        z = scan.f === me.f ? scan.z : 0
      dot(x, z, 1.6 + Math.sin(tick * 6) * 0.53, '#ff934477')
      dot(x, z, 0.79, '#ffb134')
    }
    dot(me.x, me.z, 1, '#9b69f8')
    dot(me.x, me.z, 0.59, '#fff')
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
    text(map.lastChild, t(me.f ? '2 этаж' : '1 этаж') + (s.single ? ' · ' + t('Боты') : ''))
    drawMap(me, s.scan, tick)
    button(use, hide ? 'Копировать' : 'Проверить', hide ? 'wand' : '', s.cool, wait || end)
    button(power, hide ? 'Рывок' : 'Радар', hide ? 'dash' : 'radar', s.power, wait || end)
    let msg = notes[s.note]
    if (s.scan && s.scan.f !== me.f)
      msg = s.scan.f ? 'Цель наверху · Иди к лестнице' : 'Цель внизу · Иди к лестнице'
    if (!msg)
      msg = wait
        ? 'Предметы прячутся…'
        : hide
          ? 'Копируй предметы и прячься'
          : 'Проверяй предметы рядом'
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
