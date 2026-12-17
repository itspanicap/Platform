import { t, language } from './i18n.js'
import { watchEditor } from './display.js'

const $ = (s) => document.querySelector(s)
let reply, locale, closing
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

export function initChat() {
  const panel = $('#chat'),
    toggle = $('#chatToggle'),
    input = $('#composer input')
  const log = $('#messages')
  function append(author, message, mine = false) {
    const row = document.createElement('div'),
      label = document.createElement('b')
    row.classList.toggle('mine', mine)
    label.textContent = author
    row.append(label, document.createTextNode(message))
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
  function send(text) {
    text = text.trim()
    if (!text) return
    append($('#nick span').textContent || t('Ты'), text, true)
    clearTimeout(reply)
    const response =
      text === t('Спасибо!')
        ? 'Пожалуйста!'
        : text === t('За мной!')
          ? 'Уже бегу!'
          : 'Увидимся у круга!'
    reply = setTimeout(() => append('Mochi', t(response)), 850)
  }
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
    if (locale !== language) {
      clearTimeout(reply)
      log.replaceChildren()
      locale = language
      append('Mochi', t('Привет! Соберём подарки?'))
    }
    fit()
  }
  toggle.onclick = () => (panel.hidden || panel.inert ? open() : closeChat())
  $('#chatClose').onclick = closeChat
  // Don't let a keyboard resize move the send target mid-tap.
  panel.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button') && document.activeElement === input)
      event.preventDefault()
  })
  $('#composer').onsubmit = (e) => {
    e.preventDefault()
    if (!input.value.trim()) return
    send(input.value)
    input.value = ''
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
