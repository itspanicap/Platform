import { watchEditor } from './display.js'
import { scrollPane } from './scroll.js'
import { catBadge, onChatEvent, sendChat } from './net.js'

const $ = (s) => document.querySelector(s)
let closing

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

export function pushSpeechBubble(container, text) {
  if (!container) return
  container.hidden = false
  const item = document.createElement('div')
  item.className = 'bubble-item'
  const span = document.createElement('span')
  span.textContent = text
  item.append(span)
  container.prepend(item)
  while (container.childElementCount > 5) {
    container.lastElementChild.remove()
  }
  const h = item.getBoundingClientRect().height
  const hasOlder = container.childElementCount > 1
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduced && h > 0 && hasOlder) {
    item.animate(
      [{ marginTop: -h + 'px' }, { marginTop: '0.32em' }],
      { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }
  const lifetime = item.animate(
    [
      {
        opacity: 0,
        offset: 0,
        transform: 'translateY(0.45em) scale(0.92)',
      },
      {
        opacity: 1,
        offset: reduced ? 0 : 0.025,
        transform: 'none',
      },
      {
        opacity: 1,
        offset: reduced ? 1 : 0.96,
        transform: 'none',
      },
      {
        opacity: 0,
        offset: 1,
        transform: 'translateY(-0.35em) scale(0.96)',
      },
    ],
    { duration: 10000, easing: 'ease-out' },
  )
  lifetime.onfinish = () => {
    item.remove()
    if (!container.childElementCount) container.hidden = true
  }
}

export function initChat() {
  const panel = $('#chat'),
    toggle = $('#chatToggle'),
    input = $('#composer input')
  const log = $('#messages')
  const resetMessages = scrollPane(log)

  function append(author, message, mine = false, system = false, verified = false) {
    const row = document.createElement('div')
    if (system) {
      row.className = 'system'
      row.textContent = message
    } else {
      const label = document.createElement('b')
      if (mine) row.className = 'mine'
      label.textContent = author
      if (verified) label.append(catBadge())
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
    resetMessages()
  }

  onChatEvent((event) => {
    if (event.type === 'message') {
      append(event.name, event.text, event.mine, false, event.verified)
      if (event.mine) pushSpeechBubble($('#speech'), event.text)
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
    resetMessages()
  })
  panel.addEventListener('transitionend', (e) => {
    if (e.target === panel && e.propertyName === 'height') {
      log.scrollTop = log.scrollHeight
      resetMessages()
    }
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
    if ($('#game').classList.contains('solo') || e.isComposing || e.repeat || $('#game').closest('[hidden],[inert]'))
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
