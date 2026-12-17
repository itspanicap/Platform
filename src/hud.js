import { t } from './i18n.js'
import { viewport } from './display.js'
import icons from './hud.webp?inline'
import latin from '@fontsource/montserrat/files/montserrat-latin-900-normal.woff2?inline'
import cyrillic from '@fontsource/montserrat/files/montserrat-cyrillic-900-normal.woff2?inline'
import { smooth } from './mesh.js'

export function hud(limit) {
  document.documentElement.style.setProperty('--icons', 'url(' + icons + ')')
  for (const [font, unicodeRange] of [
    [latin, 'U+0000-024F, U+2000-206F'],
    [cyrillic, 'U+0400-045F, U+0490-0491, U+2116'],
  ]) {
    const face = new FontFace('Montserrat', 'url(' + font + ')', {
      weight: '900',
      unicodeRange,
    })
    document.fonts.add(face)
    face.load().catch(console.warn)
  }
  const held = document.getElementById('held'),
    delivered = document.getElementById('delivered')
  function counter(node, text) {
    if (node.textContent === text) return
    node.textContent = text
    if (reducedMotion.matches) return
    if (node === delivered)
      node.previousElementSibling.animate(
        [
          { transform: 'rotate(-15deg)' },
          {
            transform: 'rotate(22deg) scale(1.4)',
            filter: 'brightness(1.7) drop-shadow(0 0 8px gold)',
          },
          { transform: 'rotate(0)' },
        ],
        { duration: 430 },
      )
    node.parentElement.animate?.(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.14)' },
        { transform: 'scale(1)' },
      ],
      { duration: 260 },
    )
  }
  const slots = document.getElementById('slots')
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const types = ['Вишня', 'Мята', 'Сирень', 'Манго']
  function parcel(id, locked = false) {
    return `<b class="sprite p${id} ${locked ? 'locked' : ''}" aria-hidden="true"></b>`
  }

  const totals = types.map(() => 0)
  const canvas = document.querySelector('#world canvas')
  const overlay = document.getElementById('overlay')
  const toolbar = document.getElementById('hud')
  const items = document.getElementById('items')
  const close = document.getElementById('close')
  let opener,
    best = 0
  let closing = false
  const panel = overlay.querySelector('section')
  const tucked = 'translateY(.35em) scale(.955)'
  const enter = { duration: 320, easing: 'cubic-bezier(.2,.85,.24,1)' }
  function show(button) {
    if (!overlay.hidden) return
    opener = button
    canvas.dispatchEvent(new Event('suspendinput'))
    canvas.inert = toolbar.inert = true
    const album = button.id === 'album'
    const found = totals.filter(Boolean).length
    const done = totals.reduce((a, b) => a + b, 0)
    const goals = [
      ['Доставь 10 подарков', done, 10],
      ['Собери полную стопку', best, limit],
      ['Доставь все виды подарков', found, types.length],
    ]
    const completed = goals.filter(
      ([, value, target]) => value >= target,
    ).length
    document.getElementById('panelIcon').className = album
      ? 'sprite book'
      : 'sprite cup'
    document.getElementById('heading').textContent = button.textContent.trim()
    document.getElementById('progress').textContent = album
      ? found + ' / ' + types.length
      : completed + ' / ' + goals.length
    items.className = button.id
    items.innerHTML = album
      ? types
          .map(
            (name, id) =>
              `<article>${parcel(id, !totals[id])}<span class="outline">${t(name)}</span><strong class="outline">×${totals[id]}</strong></article>`,
          )
          .join('')
      : goals
          .map(
            ([name, value, target], index) =>
              `<article class="${value >= target ? 'complete' : ''}"><b class="sprite ${['star', 'p0', 'book'][index]}"></b><span>${t(name)}</span><strong class="outline">${value >= target ? t('Готово') : value + ' / ' + target}</strong><div class="track"><i style="width:${Math.min(100, (value / target) * 100)}%"></i></div></article>`,
          )
          .join('')
    overlay.querySelector('footer').textContent = album
      ? t('Отнеси подарки в белый круг. За каждый получишь звезду!')
      : t('Цели на эту игру')
    overlay.hidden = false
    if (!reducedMotion.matches) {
      overlay.animate([{ opacity: 0 }, { opacity: 1 }], {
        ...enter,
        duration: 220,
      })
      panel.animate([{ transform: tucked }, { transform: 'none' }], enter)
    }
    close.focus()
  }
  async function hide() {
    if (closing || overlay.hidden) return
    closing = true
    if (!reducedMotion.matches) {
      const options = {
        duration: 180,
        easing: 'cubic-bezier(.4,0,.7,1)',
        fill: 'forwards',
      }
      const slide = panel.animate(
        [
          { transform: getComputedStyle(panel).transform },
          { transform: tucked },
        ],
        options,
      )
      const fade = overlay.animate(
        [{ opacity: getComputedStyle(overlay).opacity }, { opacity: 0 }],
        options,
      )
      await fade.finished.catch(() => {})
      slide.cancel()
      fade.cancel()
    }
    overlay.hidden = true
    closing = false
    canvas.inert = toolbar.inert = false
    opener.focus()
  }
  for (const id of ['album', 'goals']) {
    const button = document.getElementById(id)
    button.onclick = () => show(button)
  }
  close.onclick = hide
  overlay.onclick = (e) => {
    if (e.target === overlay) hide()
  }
  addEventListener('keydown', (e) => {
    if (
      !e.defaultPrevented &&
      !overlay.closest('[hidden],[inert]') &&
      e.key === 'Escape'
    )
      hide()
  })
  let previous = 0
  return {
    get open() {
      return !overlay.hidden
    },
    reset() {
      overlay.hidden = true
      canvas.inert = toolbar.inert = false
      previous = best = 0
      totals.fill(0)
      slots.replaceChildren()
      held.textContent = '0/' + limit
      delivered.textContent = '0'
    },
    record(id) {
      totals[id]++
    },
    update(stack, done) {
      const count = stack.length
      if (count !== previous) {
        // The entire stack leaves together. Keep each gift visible until its exit ends.
        if (!count) {
          for (const [i, cell] of Array.from(slots.children).entries()) {
            if (reducedMotion.matches) cell.remove()
            else
              cell.animate(
                [
                  { transform: 'scale(1)' },
                  {
                    transform: 'translateY(-45%) scale(0)',
                    marginInline: '-.595em',
                  },
                ],
                {
                  duration: 180,
                  delay: i * 35,
                  easing: 'ease-in',
                  fill: 'forwards',
                },
              ).onfinish = () => cell.remove()
          }
        }
        for (let i = previous; i < count; i++) {
          const cell = document.createElement('div')
          cell.innerHTML = parcel(stack[i].id)
          cell.style.setProperty('--pickup-delay', (i - previous) * 55 + 'ms')
          slots.append(cell)
        }
        previous = count
        best = Math.max(best, count)
        counter(held, count + '/' + limit)
      }
      counter(delivered, String(done))
    },
  }
}

export function greeting(anchor, t, visibility) {
  const label = document.getElementById('greeting')
  const { width: innerWidth, height: innerHeight } = viewport()
  const x = ((anchor.x + 1) * innerWidth) / 2,
    y = ((1 - anchor.y) * innerHeight) / 2
  const unit = Math.min(innerWidth / 844, innerHeight / 390)
  const gap = innerHeight * 0.026 + 14 * unit
  // Attenuate at the viewport edges as well as with distance from the player.
  const edge = Math.min(x, innerWidth - x, y - gap, innerHeight + gap - y)
  const progress = visibility * smooth(0, 32 * unit, edge)
  label.hidden = Math.abs(anchor.z) > 1 || progress < 0.001
  if (label.hidden) return
  const cx = Math.min(innerWidth - 33 * unit, Math.max(33 * unit, x))
  const cy = y - gap + unit * (Math.sin(t * 1.9) * 1.8 + 6 * (1 - progress))
  // A short overshoot as the balloon opens from its tip.
  const scale = 1 + (progress - 1) ** 2 * (2.4 * progress - 1)
  label.style.transform = `translate3d(${cx}px,${cy}px,0) translate(-50%,-100%) scale(${scale})`
}
