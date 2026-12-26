import { t } from '../i18n.js'
import { portraitCanvas } from '../portrait.js'
import { DRAW, REVEAL } from './match.js'
import { mapOrder, MAP_DRAW } from '../../server/hunt-maps.js'
import villa from './villa.webp'
import orbit from './orbit.webp'
import roofs from './roofs.webp'
import './roulette.css'

const maps = {
  villa: [villa, 'Вилла'],
  orbit: [orbit, 'Звездолёт'],
  roofs: [roofs, 'Крыши'],
}

export function roulette(root, renderer, audio, profile) {
  const panel = document.createElement('div')
  panel.className = 'huntRoll'
  panel.hidden = true
  panel.innerHTML = `<strong role="status"></strong><div class="rollRail"><div class="rollStrip"></div></div>`
  root.append(panel)
  const title = panel.firstChild,
    rail = panel.querySelector('.rollRail'),
    strip = panel.querySelector('.rollStrip')
  const cache = new Map()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let signature, round, age, stopped
  function build({ ids, winner }, self, map) {
    const rollingMap = !!map
    panel.classList.toggle('mapRoll', rollingMap)
    if (rollingMap) {
      ids = mapOrder
      winner = map
    }
    const faces = ids.map((id) => {
      const card = document.createElement('div')
      card.className = 'rollCard'
      const label = document.createElement('span')
      if (rollingMap) {
        const [src, name] = maps[id]
        label.textContent = t(name)
        card.append(label)
        return { card, url: Promise.resolve(src) }
      }
      const { name, outfit } = profile(id)
      label.textContent =
        id === self ? t('Это ты') : id < 0 ? t('Бот') + ' ' + -id : name || '#' + id
      card.append(label)
      const key = JSON.stringify(outfit)
      if (!cache.has(key)) {
        const url = portraitCanvas(renderer, outfit)
          .then((canvas) => canvas.toDataURL())
          .catch(() => null)
        cache.set(key, url)
      }
      return { card, url: cache.get(key) }
    })
    strip.replaceChildren()
    // The last stop sits at zero, measured in card pitches from the centre pointer.
    const end = ids.indexOf(winner)
    for (let i = -21; i <= 4; i++) {
      const { card, url } = faces[(((end + i) % ids.length) + ids.length) % ids.length]
      const item = card.cloneNode(true)
      item.dataset.slot = i
      item.style.left = i * 100 + '%'
      if (i === 0) item.classList.add('rollWinner')
      const img = new Image()
      img.alt = ''
      url.then((src) => {
        if (src) img.src = src
      })
      item.prepend(img)
      strip.append(item)
    }
  }
  return (state, self, dt) => {
    panel.hidden = !state.draw
    if (!state.draw) {
      signature = null
      strip.replaceChildren()
      cache.clear()
      return
    }
    const key = state.draw.ids.join(',') + ':' + state.draw.winner
    if (round !== state.round || !signature) {
      round = state.round
      age = DRAW - state.time
      stopped = false
      signature = null
      panel.classList.remove('landed')
    } else {
      // Interpolate the shared 20 Hz countdown without rolling backwards on sync.
      age = Math.max(age, Math.min(age + dt, DRAW - state.time + 0.05), DRAW - state.time)
    }
    const rollingMap = age < MAP_DRAW
    const stage = rollingMap ? state.map : key
    if (stage !== signature) {
      panel.classList.remove('landed')
      stopped = false
      build(state.draw, self, rollingMap ? state.map : null)
      signature = stage
    }
    const localAge = rollingMap ? age : age - MAP_DRAW
    const duration = rollingMap ? MAP_DRAW : DRAW - MAP_DRAW
    const fade = Math.max(0, Math.min(1, localAge / 0.2, (duration - localAge) / 0.22))
    panel.style.opacity = String(fade)
    rail.style.transform = 'scale(' + (0.94 + 0.06 * fade) + ')'
    title.style.transform = 'scale(' + (0.94 + 0.06 * fade) + ')'
    const progress = Math.min(1, localAge / (duration - (rollingMap ? 1 : REVEAL)))
    const offset = reduced.matches ? 0 : (rollingMap ? 7.25 : 17.4) * (1 - progress) ** 2.4
    strip.style.transform = 'translate3d(' + offset * 100 + '%,0,0)'
    for (const card of strip.children) {
      const distance = Math.abs(Number(card.dataset.slot) + offset)
      const scale = rollingMap
        ? 0.82 + 0.18 * Math.exp(-3 * distance ** 2)
        : 0.53 + 0.55 * Math.exp(-2.2 * distance ** 2)
      card.style.scale = String(scale)
      card.style.opacity = String(Math.max(0, Math.min(1, (1.5 - distance) * 2)))
    }
    if (!stopped && progress === 1) {
      stopped = true
      panel.classList.add('landed')
      audio.huntCue(rollingMap ? 'pickup' : 'chime')
    }
    const caption = t(
      rollingMap
        ? stopped
          ? 'Карта выбрана!'
          : 'Где играем?'
        : stopped
          ? state.draw.winner === self
            ? 'Ты охотник!'
            : 'Охотник выбран!'
          : 'Кто будет искать?',
    )
    if (title.textContent !== caption) title.textContent = caption
  }
}
