import { watchEditor } from './display.js'
import { onChatEvent, sendChat } from './net.js'

const $ = (s) => document.querySelector(s)
let closing, bubbleAnimation

export function closeChat() {
  const panel = $('#chat')
  if (panel.hidden || panel.inert) return
  $('#chatToggle').ariaExpanded = false
  panel.inert = true
  $('#composer input').blur()
  const finish = () => {
    panel.hidden = true
    panel.inert = false
    closing = null
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return finish()
  closing = panel.animate(
    [{ opacity: 0, transform: 'translateY(.65em) scale(.965)' }],
    { duration: 175, easing: 'ease-in' },
  )
  closing.onfinish = finish
}

export function shapeSpeechBubble(target) {
  const rect = target.getBoundingClientRect()
  const width = rect.width
  const height = rect.height
  if (!width || !height) return
  const unit = parseFloat(getComputedStyle(target).fontSize) / 34
  if (!unit) return
  const w = width / unit,
    h = height / unit
  const svg = target.querySelector('svg')
  if (!svg) return
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h)
  function edge(length, depth) {
    const count = Math.max(1, Math.round(Math.abs(length) / 25))
    const step = length / count
    return ('q ' + step / 2 + ' ' + depth + ' ' + step + ' 0 ').repeat(count)
  }
  const side = h - 32
  const n = Math.max(1, Math.round(side / 20))
  const arc = (dy) => ('q 9 ' + dy / 2 + ' 0 ' + dy + ' ').repeat(n)
  const d =
    'M 3 16 q 1 -15 18 -14 ' +
    edge(w - 42, -8) +
    'q 17 -1 18 14 ' +
    arc(side / n) +
    'q -1 15 -18 14 ' +
    edge(30 - w / 2, 8) +
    'l -9 15 -9 -15 ' +
    edge(30 - w / 2, 8) +
    'q -17 1 -18 -14 ' +
    ('q -9 ' + -side / n / 2 + ' 0 ' + -side / n + ' ').repeat(n) +
    'Z'
  svg.firstElementChild.setAttribute('d', d)
}

function shapeSpeech([{ target }]) {
  shapeSpeechBubble(target)
}

export function initChat() {
  new ResizeObserver(shapeSpeech).observe($('#speech'))
  const panel = $('#chat'),
    toggle = $('#chatToggle'),
    input = $('#composer input')
  const log = $('#messages')

  function append(author, message, mine = false, system = false) {
    const row = document.createElement('div')
    if (system) {
      row.className = 'system'
      row.textContent = message
    } else {
      const label = document.createElement('b')
      if (mine) row.className = 'mine'
      label.textContent = author
      row.append(label, document.createTextNode(message))
    }
    log.append(row)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      row.animate(
        [
          { opacity: 0, transform: 'translateY(.45em)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 180, easing: 'ease-out' },
      )
    if (log.childElementCount > 40) log.firstElementChild.remove()
    log.scrollTop = log.scrollHeight
  }

  function showOwnBubble(text) {
    const bubble = $('#speech')
    bubbleAnimation?.cancel()
    bubble.hidden = false
    bubble.querySelector('span').textContent = text
    requestAnimationFrame(() => shapeSpeechBubble(bubble))
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    bubbleAnimation = bubble.firstElementChild.animate(
      [
        { opacity: 0, offset: 0, transform: 'translateY(.4em) scale(.94)' },
        { opacity: 1, offset: reduced ? 0 : 0.04, transform: 'none' },
        { opacity: 1, offset: reduced ? 1 : 0.93, transform: 'none' },
        { opacity: 0, offset: 1, transform: 'none' },
      ],
      { duration: 8000 },
    )
    bubbleAnimation.onfinish = () => {
      bubble.hidden = true
    }
  }

  onChatEvent((event) => {
    if (event.type === 'message') {
      append(event.name, event.text, event.mine, false)
      if (event.mine) showOwnBubble(event.text)
    } else if (event.type === 'error') {
      append('', event.error, false, true)
    }
  })

  const fit = watchEditor(panel, (w, room) => {
    panel.classList.toggle(
      'compact',
      room < 280 || (w < 530 && input === document.activeElement),
    )
    panel.classList.toggle('narrow', w < 480 && room >= 180)
    panel.classList.toggle('short', room < 130)
    log.scrollTop = log.scrollHeight
  })
  panel.addEventListener('transitionend', (e) => {
    if (e.target === panel && e.propertyName === 'height')
      log.scrollTop = log.scrollHeight
  })
  function open() {
    if ($('#game').closest('[hidden],[inert]')) return
    $('#world canvas').dispatchEvent(new Event('suspendinput'))
    if (closing) {
      closing.onfinish = null
      closing.cancel()
      closing = null
      panel.inert = false
    }
    panel.hidden = false
    toggle.ariaExpanded = true
    fit()
  }
  toggle.onclick = () => (panel.hidden || panel.inert ? open() : closeChat())
  $('#chatClose').onclick = closeChat
  panel.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button') && document.activeElement === input)
      event.preventDefault()
  })
  $('#composer').onsubmit = (e) => {
    e.preventDefault()
    const text = input.value.trim()
    if (!text) return
    if (sendChat(text)) {
      input.value = ''
    }
    if (navigator.maxTouchPoints) input.blur()
    else input.focus({ preventScroll: true })
  }
  input.onfocus = () => {
    $('#world canvas').dispatchEvent(new Event('suspendinput'))
    fit()
  }
  input.onblur = () => requestAnimationFrame(fit)
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!panel.hidden && !e.target.closest('#chat,#chatToggle')) closeChat()
    },
    true,
  )
  document.addEventListener('keydown', (e) => {
    if (e.isComposing || e.repeat || $('#game').closest('[hidden],[inert]'))
      return
    if (e.key === 'Escape' && !panel.hidden) {
      e.preventDefault()
      if (document.activeElement === input) input.blur()
      else closeChat()
    } else if (
      e.key === 'Enter' &&
      e.target !== input &&
      !e.target.closest('#overlay')
    ) {
      e.preventDefault()
      open()
      input.focus({ preventScroll: true })
    }
  })
}
