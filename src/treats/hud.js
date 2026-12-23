// Throw Treats for Pets — Faithful casual HUD (Stats Stack, Index Panel with live 3D pet portraits,
// Hotbar, Proximity Prompts, Throw Power Meter, and Pet Reveal banner).

import * as T from 'three'
import { language } from '../i18n.js'
import { toonSun } from '../shadows.js'
import { renderThumbnail } from '../portrait.js'
import { BIOME_1, CREATURES } from './catalog.js'
import { createCreatureById } from './models.js'
import './hud.css'

const closeSvg = `<svg width="68%" height="68%" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="#08090c" stroke-width="7.8" stroke-linecap="round"/><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/></svg>`

const strengthSvg = `<svg width="100%" height="100%" viewBox="0 0 36 36" aria-hidden="true"><path d="M20.5 3L7 20h10l-2 13L29 16H19l1.5-13z" fill="#ffde3b" stroke="#08090c" stroke-width="3.6" stroke-linejoin="round"/></svg>`

const cashSvg = `<svg width="100%" height="100%" viewBox="0 0 36 36" aria-hidden="true"><rect x="3" y="8" width="30" height="20" rx="5" fill="#46e85c" stroke="#08090c" stroke-width="3.2"/><circle cx="18" cy="18" r="5.5" fill="#b7ff9e" stroke="#08090c" stroke-width="2.2"/></svg>`

const bookSvg = `<svg width="76%" height="76%" viewBox="0 0 36 36" style="transform:rotate(-10deg)" aria-hidden="true"><rect x="6" y="4" width="24" height="28" rx="4.5" fill="#ffb738" stroke="#08090c" stroke-width="3.2"/><rect x="10" y="9" width="16" height="9" rx="2.5" fill="#fff4d4" stroke="#08090c" stroke-width="2"/><path d="M10 23h16M10 27h11" stroke="#08090c" stroke-width="2.6" stroke-linecap="round"/></svg>`

function outlinedPortrait(image) {
  const canvas = document.createElement('canvas')
  const r = 6
  canvas.width = canvas.height = image.width + 2 * r
  const ctx = canvas.getContext('2d')
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12
    ctx.drawImage(image, r + Math.cos(a) * r, r + Math.sin(a) * r)
  }
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = '#0c0d14'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.globalCompositeOperation = 'source-over'
  ctx.drawImage(image, r, r)
  return canvas
}

async function renderCreaturePortraits(renderer) {
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 20)
  camera.position.set(1.25, 1.38, 2.7)
  camera.lookAt(0, 0.62, 0)
  const studio = new T.Scene()
  studio.add(toonSun())
  const target = new T.WebGLRenderTarget(256, 256, { samples: 4, colorSpace: T.SRGBColorSpace })
  const out = new Map()
  try {
    for (const def of CREATURES) {
      const rig = createCreatureById(def.id)
      const shadow = rig.root.getObjectByName('contact')
      if (shadow) shadow.visible = false
      if (def.id === 'bunny') camera.lookAt(0, 0.72, 0)
      else if (def.id === 'snowman') camera.lookAt(0, 0.72, 0)
      else camera.lookAt(0, 0.56, 0)
      studio.add(rig.root)
      const img = await renderThumbnail(renderer, studio, camera, target)
      out.set(def.id, outlinedPortrait(img))
      studio.remove(rig.root)
    }
  } finally {
    target.dispose()
  }
  return out
}

const ru = () => language === 'ru'

export function createTreatsHud(renderer, callbacks) {
  const root = document.createElement('div')
  root.id = 'treatsHud'
  root.hidden = true

  root.innerHTML = `
    <div class="tc-biome-pill tc-outline"></div>
    <div class="tc-stats-stack">
      <div class="tc-stat-row" data-stat="strength">
        <span class="tc-stat-icon">${strengthSvg}</span>
        <span class="tc-stat-val strength tc-outline">10</span>
      </div>
      <div class="tc-stat-row" data-stat="cash">
        <span class="tc-stat-icon">${cashSvg}</span>
        <span class="tc-stat-val cash tc-outline">$0</span>
      </div>
    </div>

    <button type="button" class="tc-index-btn" aria-label="Index">
      <span class="tc-index-inner">
        <span class="tc-sheen" aria-hidden="true"><i></i><i></i><i></i></span>
        ${bookSvg}
      </span>
      <span class="tc-index-label tc-outline">INDEX</span>
      <span class="tc-key-badge">R</span>
    </button>

    <button type="button" class="tc-prompt">
      <span class="tc-prompt-key">E</span>
      <span class="tc-prompt-text tc-outline"></span>
    </button>

    <div class="tc-hotbar"></div>

    <div class="tc-throw-overlay">
      <div class="tc-power-stage">
        <div class="tc-power-bar">
          <div class="tc-power-cursor"></div>
          <div class="tc-power-num tc-outline">50%</div>
        </div>
      </div>
      <div class="tc-tap-hint tc-outline"></div>
      <button type="button" class="tc-exit-action tc-outline"></button>
    </div>

    <div class="tc-reveal">
      <div class="tc-reveal-rarity tc-outline"></div>
      <div class="tc-reveal-name tc-outline"></div>
      <div class="tc-reveal-sub tc-outline"></div>
    </div>

    <div class="tc-modal" aria-hidden="true">
      <div class="tc-modal-backdrop"></div>
      <div class="tc-modal-card" role="dialog" aria-modal="true">
        <div class="tc-modal-head">
          <div style="display:flex;align-items:center;gap:0.65em">
            <h2 class="tc-modal-title tc-outline">INDEX</h2>
            <span class="tc-modal-count tc-outline">3 / 3</span>
          </div>
          <button type="button" class="tc-close-btn" aria-label="Close">
            <span class="tc-close-inner">${closeSvg}</span>
          </button>
        </div>
        <div class="tc-biome-header" style="background-image:linear-gradient(90deg, rgba(255, 160, 44, 0.84), rgba(255, 224, 118, 0.44)), url(./treats.jpg)">
          <strong class="tc-outline"></strong>
          <span class="tc-outline">3 / 3</span>
        </div>
        <div class="tc-pet-grid">${CREATURES.map(
          (c) => `
          <div class="tc-pet-card" data-pet="${c.id}">
            <div class="tc-pet-art"></div>
            <div class="tc-pet-name tc-outline"></div>
            <div class="tc-pet-rarity tc-outline"></div>
            <div class="tc-pet-income tc-outline">+$${c.incomePerSec}/s</div>
          </div>`,
        ).join('')}</div>
      </div>
    </div>
  `

  document.querySelector('#hud').append(root)

  const biomePill = root.querySelector('.tc-biome-pill')
  const strengthRow = root.querySelector('[data-stat="strength"]')
  const strengthVal = strengthRow.querySelector('.tc-stat-val')
  const cashRow = root.querySelector('[data-stat="cash"]')
  const cashVal = cashRow.querySelector('.tc-stat-val')
  const indexBtn = root.querySelector('.tc-index-btn')
  const promptBtn = root.querySelector('.tc-prompt')
  const promptText = promptBtn.querySelector('.tc-prompt-text')
  const hotbar = root.querySelector('.tc-hotbar')
  const throwOverlay = root.querySelector('.tc-throw-overlay')
  const powerStage = throwOverlay.querySelector('.tc-power-stage')
  const powerCursor = throwOverlay.querySelector('.tc-power-cursor')
  const powerNum = throwOverlay.querySelector('.tc-power-num')
  const tapHint = throwOverlay.querySelector('.tc-tap-hint')
  const exitActionBtn = throwOverlay.querySelector('.tc-exit-action')
  const revealEl = root.querySelector('.tc-reveal')
  const revealRarity = revealEl.querySelector('.tc-reveal-rarity')
  const revealName = revealEl.querySelector('.tc-reveal-name')
  const revealSub = revealEl.querySelector('.tc-reveal-sub')
  const modal = root.querySelector('.tc-modal')
  const modalBackdrop = modal.querySelector('.tc-modal-backdrop')
  const closeBtn = modal.querySelector('.tc-close-btn')

  let portraitsPromise = null
  let portraitMap = new Map()
  let indexOpen = false
  let selectedSlot = 0
  let inventory = CREATURES.map((c) => c.id)

  function ensurePortraits() {
    if (portraitsPromise) return portraitsPromise
    portraitsPromise = renderCreaturePortraits(renderer)
      .then((map) => {
        portraitMap = map
        for (const [id, canvas] of map) {
          const art = modal.querySelector(`.tc-pet-card[data-pet="${id}"] .tc-pet-art`)
          if (art) {
            const copy = document.createElement('canvas')
            copy.width = canvas.width
            copy.height = canvas.height
            copy.getContext('2d').drawImage(canvas, 0, 0)
            art.replaceChildren(copy)
          }
        }
        renderHotbar()
      })
      .catch(console.error)
    return portraitsPromise
  }

  function renderHotbar() {
    hotbar.replaceChildren()
    const maxSlots = Math.min(5, Math.max(3, inventory.length))
    for (let i = 0; i < maxSlots; i++) {
      const id = inventory[i]
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'tc-slot' + (i === selectedSlot ? ' selected' : '')
      const num = document.createElement('span')
      num.className = 'tc-slot-num tc-outline'
      num.textContent = String(i + 1)
      btn.append(num)
      if (id && portraitMap.has(id)) {
        const src = portraitMap.get(id)
        const c = document.createElement('canvas')
        c.width = src.width
        c.height = src.height
        c.getContext('2d').drawImage(src, 0, 0)
        btn.append(c)
      }
      btn.onclick = () => {
        selectedSlot = i
        renderHotbar()
      }
      hotbar.append(btn)
    }
  }

  function refreshLocale() {
    const isRu = ru()
    biomePill.textContent = isRu ? BIOME_1.nameRu : BIOME_1.name
    indexBtn.querySelector('.tc-index-label').textContent = isRu ? 'ИНДЕКС' : 'INDEX'
    modal.querySelector('.tc-modal-title').textContent = isRu ? 'ИНДЕКС' : 'INDEX'
    modal.querySelector('.tc-biome-header strong').textContent = isRu
      ? BIOME_1.nameRu
      : BIOME_1.name
    for (const c of CREATURES) {
      const card = modal.querySelector(`.tc-pet-card[data-pet="${c.id}"]`)
      if (!card) continue
      card.querySelector('.tc-pet-name').textContent = isRu ? c.nameRu : c.name
      card.querySelector('.tc-pet-rarity').textContent = isRu ? c.rarityRu : c.rarity
    }
  }

  function setIndexOpen(open) {
    indexOpen = Boolean(open)
    modal.classList.toggle('visible', indexOpen)
    modal.setAttribute('aria-hidden', String(!indexOpen))
    const worldEl = document.querySelector('#world')
    if (worldEl) worldEl.inert = indexOpen
    if (indexOpen) {
      refreshLocale()
      ensurePortraits()
      document.querySelector('#world canvas')?.dispatchEvent(new Event('suspendinput'))
    }
  }

  indexBtn.onclick = () => setIndexOpen(!indexOpen)
  closeBtn.onclick = () => setIndexOpen(false)
  modalBackdrop.onclick = () => setIndexOpen(false)
  promptBtn.onclick = () => callbacks.onPrompt?.()
  throwOverlay.onclick = (e) => {
    if (e.target === exitActionBtn) return
    callbacks.onOverlayTap?.()
  }
  exitActionBtn.onclick = (e) => {
    e.stopPropagation()
    callbacks.onOverlayExit?.()
  }

  let lastStrength = 10
  let lastCash = 0
  let revealTimer = null

  function popRow(row, gainText) {
    row.classList.remove('pop')
    void row.offsetWidth
    row.classList.add('pop')
    if (gainText) {
      const pop = document.createElement('span')
      pop.className = 'tc-gain-pop tc-outline'
      pop.textContent = gainText
      row.append(pop)
      setTimeout(() => pop.remove(), 860)
    }
  }

  function setStats(strength, cash) {
    if (strength !== lastStrength) {
      const diff = strength - lastStrength
      lastStrength = strength
      strengthVal.textContent = String(Math.floor(strength))
      if (diff > 0) popRow(strengthRow, `+${Math.floor(diff)}`)
    }
    if (cash !== lastCash) {
      const diff = cash - lastCash
      lastCash = cash
      cashVal.textContent = '$' + Math.floor(cash)
      if (diff > 0) popRow(cashRow, `+$${Math.floor(diff)}`)
    }
  }

  function setPrompt(label) {
    promptBtn.classList.toggle('visible', Boolean(label) && !indexOpen)
    if (label && promptText.textContent !== label) promptText.textContent = label
  }

  function setBiomeBanner(visible) {
    biomePill.classList.toggle('visible', Boolean(visible))
  }

  function setModeOverlay(mode, powerNorm = 0.5) {
    const active = mode === 'throwAim' || mode === 'workout'
    throwOverlay.classList.toggle('visible', active)
    powerStage.style.display = mode === 'throwAim' ? 'flex' : 'none'
    if (mode === 'throwAim') {
      const pct = Math.round(powerNorm * 100)
      powerCursor.style.bottom = pct + '%'
      powerNum.style.bottom = pct + '%'
      powerNum.textContent = pct + '%'
      tapHint.textContent = ru() ? 'НАЖМИ, ЧТОБЫ БРОСИТЬ!' : 'TAP TO THROW!'
      exitActionBtn.textContent = ru() ? 'ВЫЙТИ (Q)' : 'EXIT (Q)'
    } else if (mode === 'workout') {
      tapHint.textContent = ru() ? 'ЖМИ ДЛЯ ПОДТЯГИВАНИЯ!' : 'TAP TO PULL UP!'
      exitActionBtn.textContent = ru() ? 'СЛЕЗТЬ (Q)' : 'STOP (Q)'
    }
  }

  function showReveal(creature) {
    clearTimeout(revealTimer)
    const isRu = ru()
    revealRarity.textContent = `${isRu ? creature.rarityRu : creature.rarity} · 1 in ${creature.chanceDenom}`
    revealName.textContent = isRu ? creature.nameRu : creature.name
    revealSub.textContent = `+$${creature.incomePerSec}/s`
    revealEl.classList.add('visible')
    if (inventory.length < 5) {
      inventory.push(creature.id)
      renderHotbar()
    }
    revealTimer = setTimeout(() => revealEl.classList.remove('visible'), 2500)
  }

  function show() {
    root.hidden = false
    refreshLocale()
    ensurePortraits()
    renderHotbar()
  }

  function hide() {
    clearTimeout(revealTimer)
    revealEl.classList.remove('visible')
    setIndexOpen(false)
    setModeOverlay(null)
    setPrompt('')
    root.hidden = true
  }

  return {
    root,
    show,
    hide,
    setStats,
    setPrompt,
    setBiomeBanner,
    setModeOverlay,
    showReveal,
    toggleIndex: () => setIndexOpen(!indexOpen),
    closeIndex: () => setIndexOpen(false),
    selectSlot(i) {
      if (i >= 0 && i < Math.min(5, Math.max(3, inventory.length))) {
        selectedSlot = i
        renderHotbar()
      }
    },
    get isIndexOpen() {
      return indexOpen
    },
  }
}
