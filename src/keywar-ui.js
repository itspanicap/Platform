import './keywar.css'

const WORD_POOL = [
  'BOMB', 'WAR', 'KEY', 'SPEED', 'NUKES', 'HUNT', 'POWER', 'BLAST',
  'TURF', 'CRAFT', 'SCORE', 'BEAST', 'CROWN', 'SHIELD', 'SUPER',
  'ARENA', 'HYPER', 'FLASH', 'STORM', 'FORCE', 'GHOST', 'ROYAL',
]

export const KEY_THEMES = [
  { id: 'Default', name: 'Default', cost: 0, color: '#3399ff' },
  { id: 'Neon', name: 'Neon', cost: 500, color: '#00ffaa' },
  { id: 'Rainbow', name: 'Rainbow', cost: 1500, rainbow: true },
  { id: 'Gold', name: 'Gold', cost: 3000, color: '#ffd233' },
  { id: 'Crimson', name: 'Crimson', cost: 5000, color: '#ff2442' },
  { id: 'Cyber', name: 'Cyber', cost: 8000, color: '#b44cff' },
]

export function formatMoney(amount) {
  const val = Math.max(0, amount)
  if (val < 1000) return `$${Math.round(val)}`
  if (val < 1e6) {
    const k = val / 1000
    return Math.round(k * 10) % 10 === 0 ? `$${Math.round(k)}K` : `$${k.toFixed(1)}K`
  }
  if (val < 1e9) {
    const m = val / 1e6
    return Math.round(m * 10) % 10 === 0 ? `$${Math.round(m)}M` : `$${m.toFixed(1)}M`
  }
  return `$${(val / 1e9).toFixed(1)}B`
}

export function createKeywarUI({
  onDropBomb,
  onRespawn,
  onRevive,
  onThemeEquip,
  onModalToggle,
  onSensChange,
  onSoundToggle,
  onMusicToggle,
}) {
  const container = document.querySelector('#game main')
  let root = document.querySelector('#kw-ui')
  if (root) root.remove()

  root = document.createElement('div')
  root.id = 'kw-ui'
  root.hidden = true
  root.innerHTML = `
    <div id="kw-bar-stats" class="kw-hud-el">
      <div id="kw-bar-inner"></div>
      <div id="kw-bar-player-icon" hidden></div>
    </div>
    <div id="kw-message" class="kw-outline"></div>
    <div id="kw-left-panel" class="kw-hud-el">
      <div id="kw-stats-box">
        <div id="kw-money" class="kw-stat-val kw-outline">$0</div>
        <div id="kw-keys-count" class="kw-stat-val kw-outline">0</div>
        <div id="kw-lives" class="kw-stat-val kw-outline">3</div>
      </div>
      <div id="kw-buttons-grid">
        <button id="kw-btn-settings" class="kw-side-btn" style="background-image:url(/keywar/ui/btn-settings.png)"><span class="kw-outline">Settings</span></button>
        <button id="kw-btn-keys" class="kw-side-btn" style="background-image:url(/keywar/ui/btn-keys.png)"><span class="kw-outline">Keys</span></button>
      </div>
    </div>
    <div id="kw-inventory" class="kw-hud-el">
      <button class="kw-slot" data-item="Bomb">
        <img src="/keywar/ui/bomb.png" alt="Bomb"/>
        <span class="kw-slot-name kw-outline">Bomb</span>
        <span class="kw-slot-count kw-outline">x3</span>
        <span class="kw-slot-cd"><i></i></span>
      </button>
      <button class="kw-slot kw-slot-nuke" data-item="Nuke">
        <img src="/keywar/ui/nuke.png" alt="Nuke"/>
        <span class="kw-slot-name kw-outline">Nuke</span>
        <span class="kw-slot-count kw-outline">x3</span>
        <span class="kw-slot-cd"><i></i></span>
      </button>
      <button class="kw-slot" data-item="TNT">
        <img src="/keywar/ui/tnt.png" alt="TNT"/>
        <span class="kw-slot-name kw-outline">TNT</span>
        <span class="kw-slot-count kw-outline">x3</span>
        <span class="kw-slot-cd"><i></i></span>
      </button>
    </div>
    <div id="kw-wordhunt" class="kw-hud-el">
      <div id="kw-wh-title" class="kw-outline">Word Hunt!</div>
      <div id="kw-wh-card">
        <div id="kw-wh-w1" class="kw-wh-word kw-outline"></div>
        <div id="kw-wh-w2" class="kw-wh-word kw-outline"></div>
        <div id="kw-wh-c1" class="kw-wh-cnt kw-outline">0/0</div>
        <div id="kw-wh-c2" class="kw-wh-cnt kw-outline">0/0</div>
        <div id="kw-wh-r1" class="kw-wh-rew kw-outline"><img src="/keywar/ui/bomb.png" alt=""/>x1</div>
        <div id="kw-wh-r2" class="kw-wh-rew kw-outline"><img src="/keywar/ui/bomb.png" alt=""/>x1</div>
      </div>
      <button id="kw-skip-btn" class="kw-outline"><img src="/keywar/ui/skip-icon.png" alt=""/><span>Skip</span></button>
    </div>
    <div id="kw-blur" hidden></div>
    <div id="kw-settings-modal" class="kw-modal" hidden>
      <button class="kw-modal-close" aria-label="Close"></button>
      <div class="kw-modal-title kw-outline">SETTINGS</div>
      <div class="kw-setting-row">
        <span class="kw-outline">Music</span>
        <button id="kw-set-music" class="kw-toggle-btn kw-outline" style="background-image:url(/keywar/ui/on-btn.png)">ON</button>
      </div>
      <div class="kw-setting-row">
        <span class="kw-outline">Sound</span>
        <button id="kw-set-sound" class="kw-toggle-btn kw-outline" style="background-image:url(/keywar/ui/on-btn.png)">ON</button>
      </div>
      <div id="kw-sens-wrap">
        <div class="kw-outline" style="font-size:18px">Camera Sensitivity</div>
        <div id="kw-sens-bar"><div id="kw-sens-handle"></div></div>
      </div>
    </div>
    <div id="kw-keys-modal" class="kw-modal" hidden>
      <button class="kw-modal-close" aria-label="Close"></button>
      <div class="kw-keys-top">
        <div class="kw-tabs">
          <button class="kw-tab kw-active kw-outline" data-tab="keys">Keys</button>
        </div>
        <div id="kw-keys-money" class="kw-outline" style="font-size:22px;color:#aaff00">$0</div>
      </div>
      <div class="kw-keys-body">
        <div id="kw-theme-list"></div>
        <div id="kw-theme-preview">
          <div id="kw-preview-swatch"></div>
          <div id="kw-preview-name" class="kw-outline" style="font-size:20px">Default</div>
          <button id="kw-equip-btn" class="kw-outline">EQUIPPED</button>
        </div>
      </div>
    </div>
    <div id="kw-death" hidden>
      <div id="kw-death-title" class="kw-outline">YOU DIED!</div>
      <div id="kw-death-score" class="kw-outline">Score: 0 keys!</div>
      <button id="kw-respawn-btn" class="kw-death-btn kw-outline">Respawn</button>
      <button id="kw-revive-btn" class="kw-death-btn kw-outline"><img src="/keywar/ui/heart.png" alt=""/><span>FREE</span></button>
      <div id="kw-death-revives" class="kw-outline">You have 3 revives!</div>
    </div>
  `
  container.append(root)

  const $ = (s) => root.querySelector(s)
  const barInner = $('#kw-bar-inner')
  const barPlayerIcon = $('#kw-bar-player-icon')
  const msgEl = $('#kw-message')
  const moneyEl = $('#kw-money')
  const keysCountEl = $('#kw-keys-count')
  const livesEl = $('#kw-lives')
  const blurEl = $('#kw-blur')
  const settingsModal = $('#kw-settings-modal')
  const keysModal = $('#kw-keys-modal')
  const deathEl = $('#kw-death')

  // Inventory state
  const items = {
    Bomb: { max: 3, current: 3, timer: 0, cooldown: 8 },
    Nuke: { max: 3, current: 3, timer: 0, cooldown: 20 },
    TNT: { max: 3, current: 3, timer: 0, cooldown: 12 },
  }

  function updateInventoryUI() {
    for (const key of Object.keys(items)) {
      const slot = root.querySelector(`.kw-slot[data-item="${key}"]`)
      if (!slot) continue
      const d = items[key]
      slot.querySelector('.kw-slot-count').textContent = `x${d.current}`
      slot.classList.toggle('kw-empty', d.current <= 0)
      slot.disabled = d.current <= 0
      const cdFill = slot.querySelector('.kw-slot-cd i')
      cdFill.style.width =
        d.current < d.max ? `${(d.timer / d.cooldown) * 100}%` : '0%'
    }
  }

  for (const btn of root.querySelectorAll('.kw-slot')) {
    btn.onclick = () => {
      const key = btn.dataset.item
      if (items[key].current <= 0) return
      if (onDropBomb?.(key)) {
        items[key].current--
        items[key].timer = 0
        updateInventoryUI()
        const msg =
          key === 'Bomb'
            ? 'YOU DROPPED A BOMB!'
            : key === 'TNT'
              ? 'YOU DROPPED TNT!'
              : 'YOU LAUNCHED A NUKE!'
        showNotification(msg, false)
      }
    }
  }

  let msgTimer1 = null
  let msgTimer2 = null
  function showNotification(text, isReward = false) {
    clearTimeout(msgTimer1)
    clearTimeout(msgTimer2)
    msgEl.textContent = text
    msgEl.className = `kw-outline ${isReward ? 'kw-msg-green' : 'kw-msg-red'} kw-show`
    msgTimer1 = setTimeout(() => {
      msgEl.classList.remove('kw-show')
      msgEl.classList.add('kw-hide')
      msgTimer2 = setTimeout(() => {
        msgEl.className = 'kw-outline'
      }, 300)
    }, 2200)
  }

  // WordHunt state
  let word1 = { word: '', collected: [], pending: new Set() }
  let word2 = { word: '', collected: [], pending: new Set() }

  function pickWord(exclude = '') {
    let w = WORD_POOL[(Math.random() * WORD_POOL.length) | 0]
    while (w === exclude && WORD_POOL.length > 1) {
      w = WORD_POOL[(Math.random() * WORD_POOL.length) | 0]
    }
    return w
  }

  function initWords() {
    const w1 = pickWord(word1.word)
    const w2 = pickWord(w1)
    word1 = { word: w1, collected: Array(w1.length).fill(false), pending: new Set() }
    word2 = { word: w2, collected: Array(w2.length).fill(false), pending: new Set() }
    renderWords()
  }

  const isW1Done = () => word1.collected.length > 0 && word1.collected.every(Boolean)
  const isW2Done = () => word2.collected.length > 0 && word2.collected.every(Boolean)

  function getNeededLetters() {
    const out = []
    for (let i = 0; i < word1.word.length; i++) {
      if (!word1.collected[i] && !word1.pending.has(i)) out.push(word1.word[i])
    }
    for (let i = 0; i < word2.word.length; i++) {
      if (!word2.collected[i] && !word2.pending.has(i)) out.push(word2.word[i])
    }
    return out
  }

  function formatWordHtml(wObj) {
    let html = ''
    let count = 0
    for (let i = 0; i < wObj.word.length; i++) {
      const done = wObj.collected[i]
      if (done) count++
      html += `<span style="color:${done ? '#aaff00' : '#ffffff'}">${wObj.word[i]}</span> `
    }
    return { html: html.trim(), count }
  }

  function renderWords() {
    const r1 = formatWordHtml(word1)
    const r2 = formatWordHtml(word2)
    $('#kw-wh-w1').innerHTML = r1.html
    $('#kw-wh-w2').innerHTML = r2.html
    $('#kw-wh-c1').textContent = `${r1.count}/${word1.word.length}`
    $('#kw-wh-c2').textContent = `${r2.count}/${word2.word.length}`
    const both = isW1Done() && isW2Done()
    const skipBtn = $('#kw-skip-btn')
    skipBtn.querySelector('span').textContent = both ? 'CLAIM' : 'Skip'
    skipBtn.querySelector('img').hidden = both
  }

  function collectLetter(letter) {
    let targetIdx = 0
    let charIdx = -1
    let targetEl = null
    if (!isW1Done()) {
      for (let i = 0; i < word1.word.length; i++) {
        if (word1.word[i] === letter && !word1.collected[i] && !word1.pending.has(i)) {
          targetIdx = 1
          charIdx = i
          targetEl = $('#kw-wh-w1')
          word1.pending.add(i)
          break
        }
      }
    }
    if (targetIdx === 0 && !isW2Done()) {
      for (let i = 0; i < word2.word.length; i++) {
        if (word2.word[i] === letter && !word2.collected[i] && !word2.pending.has(i)) {
          targetIdx = 2
          charIdx = i
          targetEl = $('#kw-wh-w2')
          word2.pending.add(i)
          break
        }
      }
    }
    if (!targetIdx || !targetEl) return

    // Flying 2D letter animation (pop + spin + fly to target + impact pulse)
    const fly = document.createElement('div')
    fly.className = 'kw-fly-letter'
    fly.textContent = letter
    const angle = Math.random() * Math.PI * 2
    const rad = 10 + Math.random() * (root.clientWidth * 0.14)
    const sx = root.clientWidth * 0.5 + Math.cos(angle) * rad
    const sy = root.clientHeight * 0.5 + Math.sin(angle) * rad
    const rot = (Math.random() - 0.5) * 45
    fly.style.left = `${sx}px`
    fly.style.top = `${sy}px`
    fly.style.transform = `translate(-50%,-50%) scale(0.2) rotate(${rot}deg)`
    root.append(fly)

    requestAnimationFrame(() => {
      fly.style.transition = 'transform 0.24s cubic-bezier(0.34,1.56,0.64,1)'
      fly.style.transform = `translate(-50%, calc(-50% - 42px)) scale(1.3) rotate(${rot * 0.3}deg)`
    })

    setTimeout(() => {
      const rect = targetEl.getBoundingClientRect()
      const rootRect = root.getBoundingClientRect()
      const tx = rect.left - rootRect.left + rect.width * 0.8
      const ty = rect.top - rootRect.top + rect.height * 0.5
      fly.style.transition =
        'left 0.44s cubic-bezier(0.4,0,0.2,1), top 0.44s cubic-bezier(0.4,0,0.2,1), transform 0.44s ease-in, opacity 0.2s ease 0.26s'
      fly.style.left = `${tx}px`
      fly.style.top = `${ty}px`
      fly.style.transform = 'translate(-50%,-50%) scale(0.5) rotate(0deg)'
      fly.style.opacity = '0'

      setTimeout(() => {
        fly.remove()
        if (targetIdx === 1) {
          word1.pending.delete(charIdx)
          word1.collected[charIdx] = true
        } else {
          word2.pending.delete(charIdx)
          word2.collected[charIdx] = true
        }
        targetEl.classList.remove('kw-pulse')
        void targetEl.offsetWidth
        targetEl.classList.add('kw-pulse')
        renderWords()
      }, 450)
    }, 250)
  }

  $('#kw-skip-btn').onclick = () => {
    if (isW1Done() && isW2Done()) {
      items.Bomb.current += 2
      updateInventoryUI()
      showNotification('+2 BOMB!', true)
    }
    initWords()
  }

  // Modals (Settings & Keys)
  let openModal = null
  let musicOn = true
  let soundOn = true
  let sensValue = 0.5
  let playerMoney = 0
  let displayedMoney = 0
  let displayedKeys = 0
  let targetKeys = 0
  let ownedThemes = new Set(['Default'])
  let equippedTheme = 'Default'
  let selectedTheme = 'Default'

  function closeModals() {
    settingsModal.classList.remove('kw-open')
    keysModal.classList.remove('kw-open')
    setTimeout(() => {
      if (!openModal) {
        settingsModal.hidden = true
        keysModal.hidden = true
        blurEl.hidden = true
      }
    }, 250)
    openModal = null
    root.classList.remove('kw-modal-open')
    onModalToggle?.(false)
  }

  function showModal(el) {
    openModal = el
    blurEl.hidden = false
    el.hidden = false
    root.classList.add('kw-modal-open')
    onModalToggle?.(true)
    requestAnimationFrame(() => el.classList.add('kw-open'))
  }

  $('#kw-btn-settings').onclick = () => showModal(settingsModal)
  $('#kw-btn-keys').onclick = () => {
    renderThemeShop()
    showModal(keysModal)
  }
  blurEl.onclick = closeModals
  for (const c of root.querySelectorAll('.kw-modal-close')) {
    c.onclick = closeModals
  }

  $('#kw-set-music').onclick = (e) => {
    musicOn = !musicOn
    e.currentTarget.textContent = musicOn ? 'ON' : 'OFF'
    e.currentTarget.style.backgroundImage = `url(/keywar/ui/${musicOn ? 'on-btn' : 'off-btn'}.png)`
    onMusicToggle?.(musicOn)
  }
  $('#kw-set-sound').onclick = (e) => {
    soundOn = !soundOn
    e.currentTarget.textContent = soundOn ? 'ON' : 'OFF'
    e.currentTarget.style.backgroundImage = `url(/keywar/ui/${soundOn ? 'on-btn' : 'off-btn'}.png)`
    onSoundToggle?.(soundOn)
  }

  const sensBar = $('#kw-sens-bar')
  const sensHandle = $('#kw-sens-handle')
  let draggingSens = false
  function updateSensFromPointer(clientX) {
    const r = sensBar.getBoundingClientRect()
    sensValue = Math.max(0, Math.min(1, (clientX - r.left) / r.width))
    sensHandle.style.left = `${sensValue * 100}%`
    onSensChange?.(0.4 + sensValue * 1.6)
  }
  sensBar.onpointerdown = (e) => {
    draggingSens = true
    sensBar.setPointerCapture(e.pointerId)
    updateSensFromPointer(e.clientX)
  }
  sensBar.onpointermove = (e) => {
    if (draggingSens) updateSensFromPointer(e.clientX)
  }
  sensBar.onpointerup = () => {
    draggingSens = false
  }

  function renderThemeShop() {
    $('#kw-keys-money').textContent = formatMoney(playerMoney)
    const list = $('#kw-theme-list')
    list.replaceChildren()
    for (const th of KEY_THEMES) {
      const card = document.createElement('button')
      card.className = `kw-theme-card ${selectedTheme === th.id ? 'kw-selected' : ''}`
      const owned = ownedThemes.has(th.id)
      const bg = th.rainbow
        ? 'linear-gradient(135deg,#ff3b30,#ffcc00,#34c759,#007aff,#af52de)'
        : th.color
      card.innerHTML = `
        <div class="kw-theme-swatch" style="background:${bg}"></div>
        <div class="kw-outline" style="font-size:14px">${th.name}</div>
        ${owned ? '' : `<div class="kw-theme-cost">${formatMoney(th.cost)}</div>`}
      `
      card.onclick = () => {
        selectedTheme = th.id
        renderThemeShop()
      }
      list.append(card)
    }

    const sel = KEY_THEMES.find((t) => t.id === selectedTheme) || KEY_THEMES[0]
    $('#kw-preview-name').textContent = sel.name
    $('#kw-preview-swatch').style.background = sel.rainbow
      ? 'linear-gradient(135deg,#ff3b30,#ffcc00,#34c759,#007aff,#af52de)'
      : sel.color
    const equipBtn = $('#kw-equip-btn')
    const owned = ownedThemes.has(sel.id)
    if (owned) {
      equipBtn.textContent = equippedTheme === sel.id ? 'EQUIPPED' : 'EQUIP'
      equipBtn.style.filter = 'hue-rotate(0deg)'
    } else if (playerMoney >= sel.cost) {
      equipBtn.textContent = `BUY ${formatMoney(sel.cost)}`
      equipBtn.style.filter = 'hue-rotate(-40deg) saturate(1.4)'
    } else {
      equipBtn.textContent = `NEED ${formatMoney(sel.cost)}`
      equipBtn.style.filter = 'hue-rotate(150deg) saturate(1.6)'
    }
  }

  $('#kw-equip-btn').onclick = () => {
    const sel = KEY_THEMES.find((t) => t.id === selectedTheme) || KEY_THEMES[0]
    if (!ownedThemes.has(sel.id)) {
      if (playerMoney < sel.cost) return
      playerMoney -= sel.cost
      ownedThemes.add(sel.id)
    }
    equippedTheme = sel.id
    onThemeEquip?.(sel.id)
    renderThemeShop()
  }

  // Death Screen
  let scoreCountTimer = null
  function showDeathScreen(keysCount, revivesLeft) {
    closeModals()
    root.classList.add('kw-modal-open')
    deathEl.hidden = false
    requestAnimationFrame(() => deathEl.classList.add('kw-open'))
    $('#kw-death-revives').textContent =
      revivesLeft === 1
        ? 'You have 1 revive!'
        : revivesLeft > 1
          ? `You have ${revivesLeft} revives!`
          : 'No revives left!'
    const revBtn = $('#kw-revive-btn')
    revBtn.disabled = revivesLeft <= 0
    revBtn.style.opacity = revivesLeft > 0 ? '1' : '0.45'
    revBtn.querySelector('span').textContent = revivesLeft > 0 ? 'FREE' : '0'

    let cur = 0
    clearInterval(scoreCountTimer)
    const start = performance.now()
    scoreCountTimer = setInterval(() => {
      const p = Math.min(1, (performance.now() - start) / 600)
      cur = Math.round(keysCount * (1 - (1 - p) * (1 - p)))
      $('#kw-death-score').textContent =
        cur === 1 ? 'Score: 1 key!' : `Score: ${cur} keys!`
      if (p >= 1) clearInterval(scoreCountTimer)
    }, 16)
  }

  function hideDeathScreen() {
    clearInterval(scoreCountTimer)
    deathEl.classList.remove('kw-open')
    root.classList.remove('kw-modal-open')
    setTimeout(() => {
      deathEl.hidden = true
    }, 350)
  }

  $('#kw-respawn-btn').onclick = () => {
    hideDeathScreen()
    onRespawn?.()
  }
  $('#kw-revive-btn').onclick = () => {
    hideDeathScreen()
    onRevive?.()
  }

  // BarStats smoothing
  const barRatios = new Map()
  const barSegs = new Map()
  let barReorderTick = 0

  function updateBar(scores, selfId, colorMap, isRainbow, dt) {
    let total = 0
    for (const [, cnt] of scores) total += cnt
    if (total <= 0) total = 1

    const activeIds = new Set(scores.map(([id]) => id))
    for (const [id, seg] of barSegs.entries()) {
      if (!activeIds.has(id)) {
        seg.remove()
        barSegs.delete(id)
        barRatios.delete(id)
      }
    }

    for (const [id, cnt] of scores) {
      const target = cnt / total
      const prev = barRatios.get(id) ?? target
      const next = prev + (target - prev) * Math.min(1, dt * 6)
      barRatios.set(id, next)

      let seg = barSegs.get(id)
      if (!seg) {
        seg = document.createElement('div')
        seg.className = 'kw-bar-seg'
        seg.innerHTML = '<span class="kw-bar-pct"></span>'
        barInner.append(seg)
        barSegs.set(id, seg)
      }
      const hex = colorMap.get(id) || '#3399ff'
      seg.classList.toggle('kw-rainbow', id === selfId && isRainbow)
      if (!(id === selfId && isRainbow)) seg.style.backgroundColor = hex
      seg.style.flexGrow = String(Math.max(0.001, next))
      seg.style.display = next < 0.002 ? 'none' : 'flex'
      const pct = seg.firstElementChild
      pct.textContent = `${Math.round(next * 100)}%`
      pct.style.display = next >= 0.04 ? '' : 'none'
    }

    if (++barReorderTick >= 8) {
      barReorderTick = 0
      const sorted = [...barSegs.entries()].sort(
        (a, b) => (barRatios.get(a[0]) || 0) - (barRatios.get(b[0]) || 0),
      )
      for (const [, seg] of sorted) barInner.append(seg)
    }

    const selfSeg = barSegs.get(selfId)
    if (selfSeg && selfSeg.style.display !== 'none') {
      const r = selfSeg.getBoundingClientRect()
      const p = barInner.getBoundingClientRect()
      if (p.width > 0) {
        barPlayerIcon.hidden = false
        barPlayerIcon.style.left = `${((r.left + r.width * 0.5 - p.left) / p.width) * 100}%`
      }
    } else {
      barPlayerIcon.hidden = true
    }
  }

  function step(dt) {
    for (const key of Object.keys(items)) {
      const d = items[key]
      if (d.current < d.max) {
        d.timer += dt
        if (d.timer >= d.cooldown) {
          d.timer = 0
          d.current++
        }
      }
    }
    updateInventoryUI()

    displayedMoney += (playerMoney - displayedMoney) * Math.min(1, dt * 10)
    displayedKeys += (targetKeys - displayedKeys) * Math.min(1, dt * 10)
    moneyEl.textContent = formatMoney(displayedMoney)
    keysCountEl.textContent = String(Math.round(displayedKeys))
  }

  function reset() {
    items.Bomb = { max: 3, current: 3, timer: 0, cooldown: 8 }
    items.Nuke = { max: 3, current: 3, timer: 0, cooldown: 20 }
    items.TNT = { max: 3, current: 3, timer: 0, cooldown: 12 }
    playerMoney = displayedMoney = 0
    targetKeys = displayedKeys = 0
    livesEl.textContent = '3'
    barRatios.clear()
    for (const seg of barSegs.values()) seg.remove()
    barSegs.clear()
    barPlayerIcon.hidden = true
    closeModals()
    hideDeathScreen()
    initWords()
    updateInventoryUI()
  }

  return {
    root,
    setVisible(v) {
      root.hidden = !v
    },
    isModalOpen: () => !!openModal || !deathEl.hidden,
    addMoney(amt) {
      playerMoney += amt
    },
    setKeysCount(cnt) {
      targetKeys = cnt
    },
    setLives(l) {
      livesEl.textContent = String(l)
    },
    getNeededLetters,
    collectLetter,
    showNotification,
    showDeathScreen,
    hideDeathScreen,
    updateBar,
    step,
    reset,
    destroy() {
      root.remove()
    },
  }
}
