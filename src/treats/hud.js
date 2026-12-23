// Throw Treats for Pets — 1:1 faithful HUD ported directly from Throw a cookie:
// - Bottom-left Stats Stack (Strength + Cash with real PNG icons & SVG outlined gradient numbers)
// - Left INDEX button (R) & dark-striped Index modal (vertical Snowy Village art + 3D portrait cards)
// - Bottom-center Inventory Hotbar
// - Line Stand 6-segment Power Meter, cinema bars, POV vignette, screen flash, black fade
// - Flight HUD (Luck plaque + Biome fade strip) & Letter-by-letter Reveal HUD
// - Pull-up Bar blue striped XP bar + Exit button

import * as T from 'three'
import { toonSun } from '../shadows.js'
import { renderThumbnail } from '../portrait.js'
import { BIOME_1, CREATURES, STARTING_STRENGTH, getXpForNextLevel } from './catalog.js'
import { createCreatureById } from './models.js'
import './hud.css'

const SVG_NS = 'http://www.w3.org/2000/svg'

const LUCK_TIERS = [
  { minLuck: 0, top: '#ffffff', bottom: '#d9eeff', plaqueBg: 'rgba(215, 236, 255, 0.22)' },
  { minLuck: 2.5, top: '#9cf2ff', bottom: '#3ec6ff', plaqueBg: 'rgba(62, 198, 255, 0.25)' },
  { minLuck: 5.0, top: '#ffafff', bottom: '#f056ff', plaqueBg: 'rgba(240, 86, 255, 0.25)' },
  { minLuck: 9.0, top: '#ffe875', bottom: '#ff9526', plaqueBg: 'rgba(255, 165, 38, 0.26)' },
  { minLuck: 14.0, top: '#d69bff', bottom: '#7c3aed', plaqueBg: 'rgba(155, 92, 246, 0.28)' },
]

function ensureMontserratFont() {
  if (typeof document === 'undefined') return
  if (document.getElementById('tc-montserrat-font')) return
  const link = document.createElement('link')
  link.id = 'tc-montserrat-font'
  link.rel = 'stylesheet'
  link.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@800;900&display=swap'
  document.head.appendChild(link)
}

function isTouchDevice() {
  return (
    typeof window !== 'undefined' &&
    (navigator.maxTouchPoints > 0 || window.matchMedia?.('(pointer: coarse)').matches)
  )
}

function formatMoney(n) {
  const v = Math.max(0, Math.floor(n))
  if (v >= 1_000_000) return '$' + (v / 1_000_000).toFixed(2).replace(/\.?0+$/, '') + 'M'
  if (v >= 10_000) return '$' + (v / 1_000).toFixed(1).replace(/\.0$/, '') + 'K'
  return '$' + v.toLocaleString('en-US')
}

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
  const studio = new T.Scene()
  studio.add(toonSun())
  const target = new T.WebGLRenderTarget(256, 256, { samples: 4, colorSpace: T.SRGBColorSpace })
  const out = new Map()
  try {
    for (const def of CREATURES) {
      const rig = createCreatureById(def.id)
      const shadow = rig.root.getObjectByName('contact')
      if (shadow) shadow.visible = false
      camera.lookAt(0, def.id === 'hamster' ? 0.56 : 0.72, 0)
      studio.add(rig.root)
      const img = await renderThumbnail(renderer, studio, camera, target)
      out.set(def.id, outlinedPortrait(img).toDataURL('image/png'))
      studio.remove(rig.root)
    }
  } finally {
    target.dispose()
  }
  return out
}

function getGradeMeta(powerValue) {
  if (powerValue >= 17) return { kind: 'perfect', label: 'PERFECT!', color: '#68ff46' }
  if (powerValue >= 12) return { kind: 'great', label: 'GREAT!', color: '#ffe033' }
  if (powerValue >= 7) return { kind: 'good', label: 'GOOD!', color: '#ff9c33' }
  return { kind: 'weak', label: 'WEAK', color: '#ff5038' }
}

export function createTreatsHud(renderer, callbacks) {
  ensureMontserratFont()

  const root = document.createElement('div')
  root.id = 'treatsHud'
  root.hidden = true

  root.innerHTML = `
    <svg aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">
      <defs>
        <linearGradient id="tc-strength-main-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#c8f4ff"/>
          <stop offset="50%" stop-color="#45caff"/>
          <stop offset="100%" stop-color="#0ea5e9"/>
        </linearGradient>
        <linearGradient id="tc-balance-main-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#c8ff5c"/>
          <stop offset="48%" stop-color="#4dff3b"/>
          <stop offset="100%" stop-color="#12c92a"/>
        </linearGradient>
        <linearGradient id="tc-power-rainbow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ff5e8a"/>
          <stop offset="22%" stop-color="#ffcf40"/>
          <stop offset="46%" stop-color="#62ff75"/>
          <stop offset="72%" stop-color="#44e2ff"/>
          <stop offset="100%" stop-color="#e66bff"/>
        </linearGradient>
        <linearGradient id="tc-biome-snowy-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${BIOME_1.colorTop}"/>
          <stop offset="100%" stop-color="${BIOME_1.colorBottom}"/>
        </linearGradient>
        <linearGradient id="tc-flight-luck-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop id="tc-luck-top" offset="0%" stop-color="#ffffff"/>
          <stop id="tc-luck-bot" offset="100%" stop-color="#d9eeff"/>
        </linearGradient>
        <linearGradient id="tc-reveal-final-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#c8ff7a"/>
        </linearGradient>
        <linearGradient id="tc-idx-coming-soon-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffe985"/>
          <stop offset="100%" stop-color="#ff9929"/>
        </linearGradient>
      </defs>
    </svg>

    <!-- Bottom-left Stats Stack: Strength + Cash -->
    <div id="tc-stats-hud-stack">
      <div id="tc-strength-hud">
        <div id="tc-strength-pop">
          <img id="tc-strength-icon" src="./treats-strength.png" alt="" draggable="false"/>
          <svg id="tc-strength-svg" aria-hidden="true">
            <text class="tc-strength-text" x="3" y="56%" text-anchor="start" dominant-baseline="central" fill="url(#tc-strength-main-grad)">${STARTING_STRENGTH}</text>
          </svg>
        </div>
      </div>
      <div id="tc-balance-hud">
        <div id="tc-balance-pop">
          <img id="tc-balance-icon" src="./treats-cash.png" alt="" draggable="false"/>
          <svg id="tc-balance-svg" aria-hidden="true">
            <text class="tc-balance-text" x="3" y="56%" text-anchor="start" dominant-baseline="central" fill="url(#tc-balance-main-grad)">$0</text>
          </svg>
        </div>
      </div>
    </div>

    <!-- Left-side INDEX toggle button -->
    <div id="tc-index-toggle-wrap" class="visible">
      <button type="button" id="tc-index-toggle-btn" aria-label="Index">
        <span class="tc-index-toggle-inner">
          <span class="tc-index-sheen" aria-hidden="true">
            <span class="tc-index-streak s1"></span>
            <span class="tc-index-streak s2"></span>
            <span class="tc-index-streak s3"></span>
          </span>
          <img class="tc-index-toggle-icon" src="./treats-index.png" alt="" draggable="false"/>
        </span>
        <svg class="tc-index-toggle-label-svg" aria-hidden="true">
          <text class="tc-index-toggle-label-text" x="50%" y="55%" text-anchor="middle" dominant-baseline="central">INDEX</text>
        </svg>
        <span class="tc-index-key-badge">R</span>
      </button>
    </div>

    <!-- Bottom-center Inventory Hotbar -->
    <div id="tc-inventory-hotbar"></div>

    <!-- Compact Proximity Prompt (Pull-up bar) -->
    <button type="button" id="tc-world-prompt">
      <span class="tc-prompt-key">E</span>
      <span class="tc-prompt-label"></span>
    </button>

    <!-- Pull-up Bar Workout UI -->
    <div id="tc-pullup-ui">
      <div id="tc-pullup-xp-wrap">
        <div id="tc-pullup-xp-track">
          <div id="tc-pullup-xp-fill"></div>
        </div>
        <svg id="tc-pullup-xp-svg" aria-hidden="true">
          <text id="tc-pullup-lvl-txt" class="tc-pullup-xp-text" x="14" y="54%" text-anchor="start" dominant-baseline="central">LVL 1</text>
          <text id="tc-pullup-prog-txt" class="tc-pullup-xp-text" x="96%" y="54%" text-anchor="end" dominant-baseline="central">0 / 25</text>
        </svg>
      </div>
      <button type="button" id="tc-pullup-exit-btn"><span>EXIT (Q)</span></button>
    </div>

    <!-- Line Stand & Throw Arena UI -->
    <div id="line-stand-ui-root">
      <div id="line-tap-catcher"></div>
      <div id="line-tap-flash"></div>
      <div id="line-pov-vignette"></div>
      <div id="line-cine-top" class="line-cine-bar"></div>
      <div id="line-cine-bottom" class="line-cine-bar"></div>

      <div id="line-power-wrap">
        <div id="line-power-stage">
          <div id="line-power-bar">
            <div id="line-power-bar-rainbow"></div>
            <div class="line-power-divider" style="top:16.6667%"></div>
            <div class="line-power-divider" style="top:33.3333%"></div>
            <div class="line-power-divider" style="top:50%"></div>
            <div class="line-power-divider" style="top:66.6667%"></div>
            <div class="line-power-divider" style="top:83.3333%"></div>
          </div>
          <div id="line-power-mover">
            <div id="line-power-indicator"></div>
            <div id="line-power-num-anchor">
              <svg class="tc-svg line-power-num-svg" aria-hidden="true">
                <text id="line-power-num-text" class="tc-svg-text line-power-num-text" x="6" y="50%" text-anchor="start" dominant-baseline="central" fill="#ffffff">+1</text>
              </svg>
            </div>
          </div>
          <div id="line-power-pop-anchor">
            <svg class="tc-svg line-power-pop-svg" aria-hidden="true">
              <text id="line-power-pop-text" class="tc-svg-text line-power-pop-text" x="6" y="50%" text-anchor="start" dominant-baseline="central" fill="#68ff46">+19 POWER</text>
            </svg>
          </div>
          <div id="line-bottom-label">
            <svg class="tc-svg line-bottom-label-svg" aria-hidden="true">
              <text id="line-bottom-label-text" class="tc-svg-text line-bottom-label-text" x="50%" y="50%" text-anchor="middle" dominant-baseline="central" fill="#ffffff">TAP TO THROW!</text>
            </svg>
          </div>
        </div>
      </div>

      <button type="button" id="line-exit-btn"><span>EXIT (Q)</span></button>
      <div id="line-fade-overlay"></div>
    </div>

    <!-- Flight HUD (Top Center) -->
    <div id="tc-flight-hud">
      <div id="tc-flight-luck-plaque">
        <svg id="tc-flight-luck-svg" aria-hidden="true">
          <text id="tc-flight-luck-text" class="tc-flight-luck-text" x="50%" y="56%" text-anchor="middle" dominant-baseline="central" fill="url(#tc-flight-luck-grad)">1.00X</text>
        </svg>
        <svg id="tc-flight-luck-sub-svg" aria-hidden="true">
          <text class="tc-flight-luck-sub-text" x="50%" y="55%" text-anchor="middle" dominant-baseline="central">LUCK</text>
        </svg>
      </div>
      <div id="tc-flight-biome-strip">
        <svg id="tc-flight-biome-svg" aria-hidden="true">
          <text class="tc-flight-biome-text" x="50%" y="55%" text-anchor="middle" dominant-baseline="central" fill="url(#tc-biome-snowy-grad)">${BIOME_1.name}</text>
        </svg>
      </div>
    </div>

    <!-- Reveal HUD (Bottom Center) -->
    <div id="tc-reveal-hud">
      <div id="tc-reveal-stage">
        <div id="tc-reveal-slots"></div>
        <div id="tc-reveal-new-badge">
          <svg id="tc-reveal-new-svg" aria-hidden="true">
            <text class="tc-reveal-new-text" x="50%" y="54%" text-anchor="middle" dominant-baseline="central">NEW!</text>
          </svg>
        </div>
      </div>
      <div id="tc-reveal-meta-row">
        <svg id="tc-reveal-income-svg" aria-hidden="true">
          <text id="tc-reveal-income-text" class="tc-reveal-income-text" x="50%" y="54%" text-anchor="middle" dominant-baseline="central">+$1/s</text>
        </svg>
      </div>
      <div id="tc-reveal-continue">
        <svg id="tc-reveal-continue-svg" aria-hidden="true">
          <text id="tc-reveal-continue-text" class="tc-reveal-continue-text" x="50%" y="54%" text-anchor="middle" dominant-baseline="central">click to continue</text>
        </svg>
      </div>
    </div>

    <div id="tc-skip-hint">
      <svg id="tc-skip-hint-svg" aria-hidden="true">
        <text id="tc-skip-hint-text" class="tc-reveal-continue-text" x="50%" y="54%" text-anchor="middle" dominant-baseline="central">click to skip</text>
      </svg>
    </div>

    <!-- INDEX Modal Window -->
    <div id="tc-index-backdrop"></div>
    <div id="tc-index-panel" role="dialog" aria-modal="true" aria-hidden="true">
      <div class="tc-index-header">
        <div class="tc-index-header-left">
          <img class="tc-index-header-icon" src="./treats-index.png" alt="" draggable="false"/>
          <svg class="tc-index-title-svg" aria-hidden="true">
            <text class="tc-index-title-text" x="2" y="55%" text-anchor="start" dominant-baseline="central">INDEX</text>
          </svg>
          <svg class="tc-index-total-svg" aria-hidden="true">
            <text id="tc-index-total-text" class="tc-index-total-text" x="2" y="56%" text-anchor="start" dominant-baseline="central">3 / 3</text>
          </svg>
        </div>
        <button type="button" id="tc-index-close-btn" aria-label="Close">
          <span class="tc-index-close-inner">
            <svg class="tc-index-close-svg" aria-hidden="true">
              <text class="tc-index-close-text" x="50%" y="55%" text-anchor="middle" dominant-baseline="central">X</text>
            </svg>
          </span>
        </button>
      </div>
      <div class="tc-index-list-pane">
        <div class="tc-index-biome-section">
          <div class="tc-index-biome-art-wrap">
            <img class="tc-index-biome-art" src="./treats.jpg" alt="Snowy Village" draggable="false"/>
          </div>
          <div class="tc-index-biome-right">
            <div class="tc-index-biome-header">
              <svg class="tc-index-biome-title-svg" aria-hidden="true">
                <text class="tc-index-biome-title-text" x="2" y="55%" text-anchor="start" dominant-baseline="central" fill="url(#tc-biome-snowy-grad)">${BIOME_1.name}</text>
              </svg>
              <svg class="tc-index-biome-count-svg" aria-hidden="true">
                <text id="tc-index-biome-count-text" class="tc-index-biome-count-text" x="98%" y="55%" text-anchor="end" dominant-baseline="central">3 / 3</text>
              </svg>
            </div>
            <div class="tc-index-cards-grid">${CREATURES.map(
              (c) => `
              <div class="tc-index-card" data-pet="${c.id}">
                <svg class="tc-index-card-name-svg" viewBox="0 0 130 26" aria-hidden="true">
                  <text class="tc-index-card-name-text" x="65" y="14" text-anchor="middle" dominant-baseline="central">${c.name}</text>
                </svg>
                <img class="tc-index-card-icon" alt="${c.name}" draggable="false"/>
                <div class="tc-index-card-bottom">
                  <svg class="tc-index-card-rarity-svg" viewBox="0 0 130 19" aria-hidden="true">
                    <text class="tc-index-card-rarity-text" x="65" y="10" text-anchor="middle" dominant-baseline="central">${c.rarity.toUpperCase()}</text>
                  </svg>
                  <svg class="tc-index-card-income-svg" viewBox="0 0 130 20" aria-hidden="true">
                    <text class="tc-index-card-income-text" x="65" y="10" text-anchor="middle" dominant-baseline="central">+$${c.incomePerSec}/s</text>
                  </svg>
                </div>
              </div>`,
            ).join('')}</div>
          </div>
        </div>
        <div class="tc-index-coming-soon">
          <div class="tc-index-coming-line"></div>
          <div class="tc-index-coming-badge">
            <img class="tc-index-coming-lock" src="./treats-lock.png" alt="" draggable="false"/>
            <svg style="width:calc(190px * var(--tc-ui-scale, 1));height:calc(28px * var(--tc-ui-scale, 1));overflow:visible" aria-hidden="true">
              <text x="2" y="55%" dominant-baseline="central" fill="url(#tc-idx-coming-soon-grad)" stroke="#08090c" stroke-width="5.5" paint-order="stroke fill" font-family="Montserrat, Arial Black, sans-serif" font-weight="900" font-size="21">COMING SOON</text>
            </svg>
          </div>
          <div class="tc-index-coming-line right"></div>
        </div>
      </div>
    </div>
  `

  document.querySelector('#hud').append(root)

  // Element references
  const statsStack = root.querySelector('#tc-stats-hud-stack')
  const strengthHud = root.querySelector('#tc-strength-hud')
  const strengthPop = root.querySelector('#tc-strength-pop')
  const strengthText = root.querySelector('.tc-strength-text')
  const balanceHud = root.querySelector('#tc-balance-hud')
  const balancePop = root.querySelector('#tc-balance-pop')
  const balanceText = root.querySelector('.tc-balance-text')
  const indexToggleWrap = root.querySelector('#tc-index-toggle-wrap')
  const indexToggleBtn = root.querySelector('#tc-index-toggle-btn')
  const indexBackdrop = root.querySelector('#tc-index-backdrop')
  const indexPanel = root.querySelector('#tc-index-panel')
  const indexCloseBtn = root.querySelector('#tc-index-close-btn')
  const indexTotalText = root.querySelector('#tc-index-total-text')
  const indexBiomeCountText = root.querySelector('#tc-index-biome-count-text')
  const hotbarEl = root.querySelector('#tc-inventory-hotbar')
  const worldPrompt = root.querySelector('#tc-world-prompt')
  const worldPromptLabel = worldPrompt.querySelector('.tc-prompt-label')

  const pullupUi = root.querySelector('#tc-pullup-ui')
  const pullupXpFill = root.querySelector('#tc-pullup-xp-fill')
  const pullupLvlTxt = root.querySelector('#tc-pullup-lvl-txt')
  const pullupProgTxt = root.querySelector('#tc-pullup-prog-txt')
  const pullupExitBtn = root.querySelector('#tc-pullup-exit-btn')

  const tapCatcher = root.querySelector('#line-tap-catcher')
  const tapFlash = root.querySelector('#line-tap-flash')
  const povVignette = root.querySelector('#line-pov-vignette')
  const cineTop = root.querySelector('#line-cine-top')
  const cineBot = root.querySelector('#line-cine-bottom')
  const fadeOverlay = root.querySelector('#line-fade-overlay')
  const powerWrap = root.querySelector('#line-power-wrap')
  const powerStage = root.querySelector('#line-power-stage')
  const powerBar = root.querySelector('#line-power-bar')
  const powerMover = root.querySelector('#line-power-mover')
  const powerIndicator = root.querySelector('#line-power-indicator')
  const powerNumAnchor = root.querySelector('#line-power-num-anchor')
  const powerNumText = root.querySelector('#line-power-num-text')
  const powerPopAnchor = root.querySelector('#line-power-pop-anchor')
  const powerPopText = root.querySelector('#line-power-pop-text')
  const bottomLabel = root.querySelector('#line-bottom-label')
  const bottomLabelText = root.querySelector('#line-bottom-label-text')
  const lineExitBtn = root.querySelector('#line-exit-btn')

  const flightHud = root.querySelector('#tc-flight-hud')
  const luckPlaque = root.querySelector('#tc-flight-luck-plaque')
  const luckText = root.querySelector('#tc-flight-luck-text')
  const luckTopStop = root.querySelector('#tc-luck-top')
  const luckBotStop = root.querySelector('#tc-luck-bot')

  const revealHud = root.querySelector('#tc-reveal-hud')
  const revealSlotsRow = root.querySelector('#tc-reveal-slots')
  const revealNewBadge = root.querySelector('#tc-reveal-new-badge')
  const revealMetaRow = root.querySelector('#tc-reveal-meta-row')
  const revealIncomeText = root.querySelector('#tc-reveal-income-text')
  const revealContinue = root.querySelector('#tc-reveal-continue')
  const revealContinueText = root.querySelector('#tc-reveal-continue-text')
  const skipHint = root.querySelector('#tc-skip-hint')
  const skipHintText = root.querySelector('#tc-skip-hint-text')

  // Build 4 pooled strength gain popup nodes
  const strPopups = []
  for (let i = 0; i < 4; i++) {
    const el = document.createElement('div')
    el.className = 'tc-strength-gain-pop'
    el.innerHTML = `<svg class="tc-strength-gain-svg" aria-hidden="true"><text class="tc-strength-gain-text" x="4" y="75%" text-anchor="start">+5</text></svg>`
    strengthHud.append(el)
    strPopups.push({ el, text: el.querySelector('text'), timer: 0, active: false })
  }

  // Build 26 pooled reveal letter slots
  const letterSlots = []
  for (let i = 0; i < 26; i++) {
    const wrap = document.createElement('span')
    wrap.className = 'tc-reveal-slot unused'
    wrap.innerHTML = `<span class="tc-reveal-bar"></span><svg class="tc-reveal-char-svg" aria-hidden="true"><text class="tc-reveal-char-text" x="50%" y="60%" text-anchor="middle" dominant-baseline="central">A</text></svg>`
    revealSlotsRow.append(wrap)
    letterSlots.push({ wrap, text: wrap.querySelector('text'), isLetter: false, revealed: false })
  }

  let portraitsPromise = null
  let portraitUrls = new Map()
  let indexOpen = false
  let inArena = false
  let onPullup = false
  let selectedSlot = 0
  let discovered = new Set(['hamster'])
  let inventory = ['hamster']

  let lastStrength = STARTING_STRENGTH
  let lastCash = 0
  let strPopToggle = false
  let balPopToggle = false
  let luckSwayToggle = false
  let lastLuckMilestone = 0
  let lastPowerNorm = -1
  let currentTiltDeg = 0
  let isMeterLocked = false

  // Reveal sequence state
  let revealActive = false
  let revealElapsed = 0
  let revealOrder = []
  let revealNextIdx = 0
  let revealStepSec = 0.11
  let revealFinished = false
  let revealFinishedAt = 0
  let revealIsNew = false

  function updateScale() {
    const w = window.innerWidth || 1280
    const h = window.innerHeight || 720
    const s = Math.max(0.55, Math.min(1.12, Math.min(w / 1280, h / 720)))
    root.style.setProperty('--tc-ui-scale', s.toFixed(3))
    const mob = isTouchDevice()
    statsStack.classList.toggle('mobile', mob)
    indexToggleWrap.classList.toggle('mobile', mob)
    revealContinueText.textContent = mob ? 'tap to continue' : 'click to continue'
    skipHintText.textContent = mob ? 'tap to skip' : 'click to skip'
  }
  updateScale()
  addEventListener('resize', updateScale)

  function syncHudVisibility() {
    const showMain = !inArena && !indexOpen
    strengthHud.classList.toggle('hidden', (!inArena && indexOpen) || (inArena && isMeterLocked))
    balanceHud.classList.toggle('hidden', !showMain)
    indexToggleWrap.classList.toggle('visible', showMain && !onPullup)
    hotbarEl.classList.toggle('visible', showMain && !onPullup && inventory.length > 0)
  }

  function syncIndexCards() {
    const countStr = `${discovered.size} / ${CREATURES.length}`
    indexTotalText.textContent = countStr
    indexBiomeCountText.textContent = countStr
    for (const c of CREATURES) {
      const card = indexPanel.querySelector(`.tc-index-card[data-pet="${c.id}"]`)
      if (!card) continue
      const unlocked = discovered.has(c.id)
      card.classList.toggle('locked', !unlocked)
      const img = card.querySelector('.tc-index-card-icon')
      if (img && portraitUrls.has(c.id)) img.src = portraitUrls.get(c.id)
    }
  }

  function renderHotbar() {
    hotbarEl.replaceChildren()
    const items = inventory.slice(-5)
    for (let i = 0; i < items.length; i++) {
      const id = items[i]
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'tc-inv-slot' + (i === selectedSlot ? ' selected' : '')
      const num = document.createElement('span')
      num.className = 'tc-inv-slot-num'
      num.textContent = String(i + 1)
      btn.append(num)
      if (portraitUrls.has(id)) {
        const img = document.createElement('img')
        img.className = 'tc-inv-slot-icon'
        img.src = portraitUrls.get(id)
        img.alt = id
        img.draggable = false
        btn.append(img)
      }
      btn.onclick = () => {
        selectedSlot = selectedSlot === i ? -1 : i
        renderHotbar()
      }
      hotbarEl.append(btn)
    }
    syncHudVisibility()
  }

  function ensurePortraits() {
    if (portraitsPromise) return portraitsPromise
    portraitsPromise = renderCreaturePortraits(renderer)
      .then((map) => {
        portraitUrls = map
        syncIndexCards()
        renderHotbar()
      })
      .catch(console.error)
    return portraitsPromise
  }

  function setIndexOpen(open) {
    if (inArena || onPullup) open = false
    indexOpen = Boolean(open)
    indexBackdrop.classList.toggle('visible', indexOpen)
    indexPanel.classList.toggle('visible', indexOpen)
    indexPanel.setAttribute('aria-hidden', String(!indexOpen))
    const worldEl = document.querySelector('#world')
    if (worldEl) worldEl.inert = indexOpen
    if (indexOpen) {
      ensurePortraits()
      syncIndexCards()
      document.querySelector('#world canvas')?.dispatchEvent(new Event('suspendinput'))
    }
    syncHudVisibility()
  }

  indexToggleBtn.onclick = () => setIndexOpen(!indexOpen)
  indexCloseBtn.onclick = () => setIndexOpen(false)
  indexBackdrop.onclick = () => setIndexOpen(false)
  worldPrompt.onclick = () => callbacks.onPrompt?.()
  pullupExitBtn.onclick = () => callbacks.onExitPullup?.()
  lineExitBtn.onclick = (e) => {
    e.stopPropagation()
    callbacks.onExitArena?.()
  }
  tapCatcher.addEventListener('pointerdown', (e) => {
    if (!tapCatcher.classList.contains('active')) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    callbacks.onArenaTap?.()
  })

  function setStats(strength, cash) {
    const sFloor = Math.floor(strength)
    if (sFloor !== lastStrength) {
      const diff = sFloor - lastStrength
      lastStrength = sFloor
      strengthText.textContent = String(sFloor)
      if (diff > 0) {
        strPopToggle = !strPopToggle
        strengthPop.classList.remove('pop-a', 'pop-b')
        strengthPop.classList.add(strPopToggle ? 'pop-a' : 'pop-b')
        const slot = strPopups.find((p) => !p.active) || strPopups[0]
        slot.active = true
        slot.timer = 0.85
        slot.text.textContent = `+${diff}`
        slot.el.classList.remove('active')
        void slot.el.offsetWidth
        slot.el.classList.add('active')
      }
    }
    const cFloor = Math.floor(cash)
    if (cFloor !== lastCash) {
      const diff = cFloor - lastCash
      lastCash = cFloor
      balanceText.textContent = formatMoney(cFloor)
      if (diff > 0) {
        balPopToggle = !balPopToggle
        balancePop.classList.remove('pop-a', 'pop-b')
        balancePop.classList.add(balPopToggle ? 'pop-a' : 'pop-b')
      }
    }
  }

  function setArenaActive(active) {
    inArena = Boolean(active)
    if (inArena && indexOpen) setIndexOpen(false)
    syncHudVisibility()
  }

  function setPullupState(active, level = 1, xp = 0) {
    onPullup = Boolean(active)
    pullupUi.classList.toggle('visible', onPullup)
    if (onPullup) {
      const next = getXpForNextLevel(level)
      const pct = Math.min(100, (xp / next) * 100)
      pullupXpFill.style.width = pct.toFixed(1) + '%'
      pullupLvlTxt.textContent = `LVL ${level}`
      pullupProgTxt.textContent = `${Math.floor(xp)} / ${next}`
    }
    syncHudVisibility()
  }

  function setPrompt(label) {
    worldPrompt.classList.toggle('visible', Boolean(label) && !indexOpen && !inArena && !onPullup)
    if (label && worldPromptLabel.textContent !== label) worldPromptLabel.textContent = label
  }

  function setTapCatcherActive(active) {
    tapCatcher.classList.toggle('active', Boolean(active))
  }

  function setScreenFade(visible) {
    fadeOverlay.classList.toggle('visible', Boolean(visible))
  }

  function setCinemaBarsVisible(visible) {
    cineTop.classList.toggle('visible', Boolean(visible))
    cineBot.classList.toggle('visible', Boolean(visible))
  }

  function setVignetteVisible(visible) {
    povVignette.classList.toggle('visible', Boolean(visible))
  }

  function setPowerMeterVisible(visible, showTapHint = true, showExit = false, immediate = false) {
    lineExitBtn.classList.toggle('visible', Boolean(visible && showExit))
    if (visible) {
      powerBar.classList.remove('rainbow-max')
      powerIndicator.classList.remove('rainbow-max', 'locked')
      powerStage.classList.remove('state-enter', 'state-tap', 'state-leave')
      powerWrap.classList.add('visible')
      if (!immediate) powerStage.classList.add('state-enter')
    } else if (immediate) {
      powerBar.classList.remove('rainbow-max')
      powerIndicator.classList.remove('rainbow-max', 'locked')
      powerStage.classList.remove('state-enter', 'state-tap', 'state-leave')
      powerWrap.classList.remove('visible')
    } else {
      powerStage.classList.remove('state-enter', 'state-tap')
      powerStage.classList.add('state-leave')
    }

    if (visible && showTapHint) {
      bottomLabelText.textContent = 'TAP TO THROW!'
      bottomLabelText.setAttribute('fill', '#ffffff')
      bottomLabel.classList.remove('mode-grade')
      bottomLabel.classList.add('visible', 'mode-hint')
    } else if (!visible && immediate) {
      bottomLabel.classList.remove('visible', 'mode-hint', 'mode-grade')
    }
    if (!visible) lastPowerNorm = -1
  }

  function updatePowerMeter(normPos, powerValue, dt = 0.016) {
    const clamped = Math.max(0, Math.min(1, normPos))
    const safeDt = Math.max(0.004, Math.min(0.1, dt))
    const prev = lastPowerNorm < 0 ? clamped : lastPowerNorm
    const vel = (clamped - prev) / safeDt
    lastPowerNorm = clamped

    powerMover.style.transform = `translate3d(0, ${(-clamped * 100).toFixed(2)}%, 0)`
    const targetTilt = isMeterLocked ? 0 : Math.max(-10, Math.min(10, vel * 4.2))
    currentTiltDeg += (targetTilt - currentTiltDeg) * (1 - Math.exp(-16 * safeDt))
    powerNumAnchor.style.transform = `translate3d(0, 50%, 0) rotate(${currentTiltDeg.toFixed(1)}deg)`
    powerNumText.textContent = `+${Math.round(powerValue)}`
  }

  function setPowerResult(visible, powerValue = 0) {
    isMeterLocked = Boolean(visible)
    const rounded = Math.round(powerValue)
    const isRainbow = visible && rounded >= 19
    powerIndicator.classList.toggle('locked', isMeterLocked)
    powerIndicator.classList.toggle('rainbow-max', isRainbow)
    powerBar.classList.toggle('rainbow-max', isRainbow)
    syncHudVisibility()

    if (!visible) {
      powerPopAnchor.classList.remove('visible')
      tapFlash.classList.remove('flash')
      return
    }
    const grade = getGradeMeta(rounded)
    currentTiltDeg = 0
    powerNumAnchor.style.transform = 'translate3d(0, 50%, 0) rotate(0deg)'
    powerStage.classList.remove('state-enter', 'state-leave')
    powerStage.classList.add('state-tap')
    lineExitBtn.classList.remove('visible')

    powerPopAnchor.style.top = lastPowerNorm >= 0.35 && lastPowerNorm <= 0.65 ? '24%' : '52%'
    const fill = isRainbow ? 'url(#tc-power-rainbow-grad)' : grade.color
    const label = rounded >= 20 ? 'MAX 20!' : grade.label
    powerNumText.textContent = `+${rounded}`
    powerNumText.setAttribute('fill', isRainbow ? 'url(#tc-power-rainbow-grad)' : '#ffffff')
    powerPopText.textContent = `+${rounded} POWER`
    powerPopText.setAttribute('fill', fill)
    bottomLabelText.textContent = label
    bottomLabelText.setAttribute('fill', fill)
    powerPopAnchor.classList.add('visible')
    bottomLabel.classList.remove('mode-hint')
    bottomLabel.classList.add('visible', 'mode-grade')

    if (grade.kind === 'perfect') {
      tapFlash.style.background = isRainbow
        ? 'linear-gradient(135deg, #ff5e8a 0%, #ffdf40 28%, #58ff7a 54%, #42e0ff 78%, #e46bff 100%)'
        : grade.color
      tapFlash.classList.remove('flash')
      void tapFlash.offsetWidth
      tapFlash.classList.add('flash')
    }
  }

  function setFlightHudVisible(visible) {
    flightHud.classList.toggle('visible', Boolean(visible))
    if (!visible) lastLuckMilestone = 0
  }

  function updateFlightHud(luck) {
    const safeLuck = Math.max(1, luck)
    luckText.textContent = safeLuck.toFixed(2) + 'X'
    let tier = LUCK_TIERS[0]
    for (const t of LUCK_TIERS) if (safeLuck >= t.minLuck) tier = t
    luckTopStop.setAttribute('stop-color', tier.top)
    luckBotStop.setAttribute('stop-color', tier.bottom)
    luckPlaque.style.setProperty('--tc-luck-bg', tier.plaqueBg)
    const mile = Math.floor(safeLuck)
    if (mile > lastLuckMilestone && mile >= 2) {
      lastLuckMilestone = mile
      luckSwayToggle = !luckSwayToggle
      luckPlaque.classList.remove('sway-a', 'sway-b')
      luckPlaque.classList.add(luckSwayToggle ? 'sway-a' : 'sway-b')
    }
  }

  function setSkipHintVisible(visible) {
    skipHint.classList.toggle('visible', Boolean(visible))
  }

  function startRevealSequence(creature) {
    const isNew = !discovered.has(creature.id)
    discovered.add(creature.id)
    inventory.push(creature.id)
    syncIndexCards()
    renderHotbar()

    revealActive = true
    revealElapsed = 0
    revealFinished = false
    revealFinishedAt = 0
    revealIsNew = isNew
    revealOrder = []
    revealNextIdx = 0

    const name = creature.name.toUpperCase()
    for (let i = 0; i < letterSlots.length; i++) {
      const slot = letterSlots[i]
      if (i >= name.length) {
        slot.wrap.className = 'tc-reveal-slot unused'
        slot.isLetter = false
        slot.revealed = false
        continue
      }
      const ch = name[i]
      if (ch === ' ') {
        slot.wrap.className = 'tc-reveal-slot space'
        slot.isLetter = false
        slot.revealed = true
      } else {
        slot.wrap.className = 'tc-reveal-slot'
        slot.text.textContent = ch
        slot.isLetter = true
        slot.revealed = false
        revealOrder.push(i)
      }
    }
    // Shuffle letter reveal order slightly for fun excitement (just like throwCutsceneUI)
    for (let i = revealOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const tmp = revealOrder[i]
      revealOrder[i] = revealOrder[j]
      revealOrder[j] = tmp
    }
    revealStepSec = Math.max(0.06, 1.15 / Math.max(1, revealOrder.length))

    revealSlotsRow.classList.remove('completed')
    revealNewBadge.classList.remove('visible')
    revealMetaRow.classList.remove('visible')
    revealContinue.classList.remove('visible')
    revealIncomeText.textContent = `+$${creature.incomePerSec}/s`
    revealHud.classList.add('visible')
  }

  function finishRevealNow() {
    if (!revealActive || revealFinished) return false
    for (const idx of revealOrder) {
      letterSlots[idx].revealed = true
      letterSlots[idx].wrap.classList.add('revealed')
    }
    revealNextIdx = revealOrder.length
    revealFinished = true
    revealFinishedAt = revealElapsed
    revealSlotsRow.classList.add('completed')
    if (revealIsNew) revealNewBadge.classList.add('visible')
    revealMetaRow.classList.add('visible')
    setSkipHintVisible(false)
    return true
  }

  function hideRevealSequence() {
    revealActive = false
    revealFinished = false
    revealHud.classList.remove('visible')
    revealSlotsRow.classList.remove('completed')
    revealNewBadge.classList.remove('visible')
    revealMetaRow.classList.remove('visible')
    revealContinue.classList.remove('visible')
  }

  function tick(dt) {
    for (const p of strPopups) {
      if (!p.active) continue
      p.timer -= dt
      if (p.timer <= 0) {
        p.active = false
        p.el.classList.remove('active')
      }
    }
    if (revealActive) {
      revealElapsed += dt
      if (!revealFinished && revealElapsed >= 0.3) {
        const targetCount = Math.min(
          revealOrder.length,
          Math.floor((revealElapsed - 0.3) / revealStepSec) + 1,
        )
        while (revealNextIdx < targetCount) {
          const idx = revealOrder[revealNextIdx++]
          letterSlots[idx].revealed = true
          letterSlots[idx].wrap.classList.add('revealed')
        }
        if (revealNextIdx >= revealOrder.length) {
          finishRevealNow()
        }
      }
      if (revealFinished && revealElapsed - revealFinishedAt >= 0.36) {
        revealContinue.classList.add('visible')
      }
    }
  }

  function show() {
    root.hidden = false
    updateScale()
    ensurePortraits()
    syncIndexCards()
    renderHotbar()
    syncHudVisibility()
  }

  function hide() {
    setIndexOpen(false)
    setArenaActive(false)
    setPullupState(false)
    setPrompt('')
    setTapCatcherActive(false)
    setScreenFade(false)
    setCinemaBarsVisible(false)
    setVignetteVisible(false)
    setFlightHudVisible(false)
    setSkipHintVisible(false)
    setPowerMeterVisible(false, false, false, true)
    setPowerResult(false)
    hideRevealSequence()
    root.hidden = true
  }

  return {
    root,
    show,
    hide,
    tick,
    setStats,
    setArenaActive,
    setPullupState,
    setPrompt,
    setTapCatcherActive,
    setScreenFade,
    setCinemaBarsVisible,
    setVignetteVisible,
    setPowerMeterVisible,
    updatePowerMeter,
    setPowerResult,
    setFlightHudVisible,
    updateFlightHud,
    setSkipHintVisible,
    startRevealSequence,
    skipRevealSequence: finishRevealNow,
    hideRevealSequence,
    isRevealFinished: () => revealFinished,
    isRevealReadyToContinue: () => revealFinished && revealElapsed - revealFinishedAt >= 0.36,
    getRevealBurstProgress: () =>
      revealFinished ? Math.max(0, Math.min(1, (revealElapsed - revealFinishedAt) / 0.55)) : 0,
    toggleIndex: () => setIndexOpen(!indexOpen),
    closeIndex: () => setIndexOpen(false),
    selectSlot(i) {
      const len = Math.min(5, inventory.length)
      if (i >= 0 && i < len) {
        selectedSlot = selectedSlot === i ? -1 : i
        renderHotbar()
      }
    },
    get isIndexOpen() {
      return indexOpen
    },
  }
}
