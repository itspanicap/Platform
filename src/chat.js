import { t, language } from './i18n.js'
import { viewport } from './display.js'

const $ = (s) => document.querySelector(s)
let reply, locale
export function closeChat() {
  const panel = $('#chat')
  if (panel.hidden) return
  $('#composer input').blur()
  panel.hidden = true
  $('#chatToggle').ariaExpanded = false
}

export function initChat() {
  const panel = $('#chat'),
    toggle = $('#chatToggle'),
    input = $('#composer input')
  const log = $('#messages'),
    vv = window.visualViewport
  function append(author, message, mine = false) {
    const row = document.createElement('div'),
      label = document.createElement('b')
    row.classList.toggle('mine', mine)
    label.textContent = author
    row.append(label, document.createTextNode(message))
    log.append(row)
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
  // Express the visible rectangle in the same axes as the rotated game.
  function fit() {
    if (panel.hidden) return
    const { width, height, rotated } = viewport()
    const left = rotated ? vv?.offsetTop : vv?.offsetLeft
    const top = rotated ? height - (vv?.offsetLeft + vv?.width) : vv?.offsetTop
    const w = (rotated ? vv?.height : vv?.width) || width
    const h = (rotated ? vv?.width : vv?.height) || height
    const room = Math.max(0, h - 16)
    panel.style.setProperty('--vw', w + 'px')
    panel.style.setProperty('--vh', room + 'px')
    panel.style.setProperty('--x', (left || 0) + 'px')
    panel.style.setProperty('--y', (top || 0) + 'px')
    panel.classList.toggle(
      'compact',
      room < 280 || (w < 530 && input === document.activeElement),
    )
    panel.classList.toggle('narrow', w < 480 && room >= 180)
    panel.classList.toggle('short', room < 130)
    log.scrollTop = log.scrollHeight
  }
  function open() {
    if ($('#game').closest('[hidden],[inert]')) return
    $('#world canvas').dispatchEvent(new Event('suspendinput'))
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
  toggle.onclick = () => (panel.hidden ? open() : closeChat())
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
  for (const button of $('#phrases').children)
    button.onclick = () => send(button.textContent)
  input.onfocus = () => {
    $('#world canvas').dispatchEvent(new Event('suspendinput'))
    fit()
  }
  input.onblur = () => requestAnimationFrame(fit)
  for (const target of [window, vv]) target?.addEventListener('resize', fit)
  vv?.addEventListener('scroll', fit)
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
