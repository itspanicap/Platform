import { currentRoomNames } from './net.js'
import { language, t } from './i18n.js'
import { scrollPane } from './scroll.js'

const $ = (selector) => document.querySelector(selector)
export function lastSeen(date) {
  if (!date) return t('Не в сети')
  const min = Math.floor((Date.now() - Date.parse(date)) / 60000)
  if (min < 1) return t('Недавно')
  const unit = min >= 1440 ? 'day' : min >= 60 ? 'hour' : 'minute'
  const count = Math.floor(
    min / (unit === 'day' ? 1440 : unit === 'hour' ? 60 : 1),
  )
  const ago = new Intl.RelativeTimeFormat(language).format(-count, unit)
  return language === 'ru' ? 'Был ' + ago : 'Last seen ' + ago
}

function duration(ms) {
  const minutes = Math.floor(ms / 60000)
  const ru = language === 'ru'
  return (
    Math.floor(minutes / 60) +
    (ru ? ' ч ' : ' h ') +
    (minutes % 60) +
    (ru ? ' мин' : ' min')
  )
}

export function setupSocial(account, avatar, refresh, updateSearch) {
  const mini = $('#mini'),
    list = $('#roomList'),
    panel = $('#roomPanel')
  const reset = scrollPane(list)
  let ticket = 0,
    timer,
    previous,
    generation = 0
  let hideTimer
  function close() {
    if (mini.hidden || mini.classList.contains('closing')) return
    ticket++
    mini.classList.add('closing')
    mini.inert = true
    hideTimer = setTimeout(
      () => {
        mini.hidden = true
        mini.classList.remove('closing')
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220,
    )
    previous?.focus({ preventScroll: true })
  }
  $('#miniClose').onclick = close
  mini.onclick = (e) => {
    if (e.target === mini) close()
  }

  function action(user) {
    const button = document.createElement('button')
    button.className = 'socialAction'
    function label(relation) {
      const key =
        { friend: 'Друзья', pending_in: 'Принять', pending_out: 'Ожидание' }[
          relation
        ] || 'Добавить'
      button.disabled = relation === 'friend' || relation === 'pending_out'
      button.textContent = t(key)
      button.title = t(key)
      button.setAttribute('aria-label', t(key) + ' · ' + user.nickname)
    }
    label(user.relation)
    button.onclick = async () => {
      button.disabled = true
      try {
        const result = await account.friendsRequest(user.id)
        label(result.relation)
        updateSearch(user.id, result.relation)
        await refresh()
        if (!panel.hidden) loadRoom()
      } catch {
        button.disabled = false
        button.textContent = t('Повторить')
      }
    }
    return button
  }

  async function open(id) {
    const current = ++ticket
    if (mini.hidden) previous = document.activeElement
    $('#miniSkin').style.opacity = '0'
    clearTimeout(hideTimer)
    mini.classList.remove('closing', 'loaded')
    mini.inert = false
    mini.hidden = false
    $('#miniClose').focus({ preventScroll: true })
    $('#miniName').textContent = '…'
    $('#miniStatus').textContent = ''
    for (const key of ['#miniAvatar', '#miniStats', '#miniAction'])
      $(key).replaceChildren()
    try {
      const u = await account.profile(id)
      if (current !== ticket) return
      $('#miniName').textContent = u.nickname
      $('#miniStatus').textContent = u.online
        ? t('В сети')
        : lastSeen(u.lastSeen)
      $('#miniStatus').classList.toggle('here', u.online)
      $('#miniAvatar').append(avatar(id, u.avatarAt))
      for (const [key, value] of [
        ['В игре с', new Date(u.joined).toLocaleDateString(language)],
        ['Наиграно', duration(u.playedMs)],
        ['Друзья', u.friends],
      ]) {
        const term = document.createElement('dt'),
          data = document.createElement('dd')
        term.textContent = t(key)
        data.textContent = value
        $('#miniStats').append(term, data)
      }
      if (id !== account.getState().account?.id)
        $('#miniAction').append(action(u))
      mini.classList.add('loaded')
      const { showSkin } = await import('./profile-skin.js')
      if (current === ticket) showSkin(u.outfit)
    } catch {
      if (current === ticket)
        $('#miniName').textContent = t('Не удалось загрузить')
    }
  }
  $('#friendsView').addEventListener('click', (e) => {
    if (e.target.closest('button,.friend-actions')) return
    const id = e.target.closest('.friend-card')?.querySelector('[data-player]')
      ?.dataset.player
    if (id) open(id)
  })

  let signature = '',
    roomLoaded = false
  async function loadRoom() {
    const current = ++generation
    try {
      const [{ players }, friends] = await Promise.all([
        account.roomPlayers(),
        account.friendsList(),
      ])
      if (current !== generation) return
      const relations = new Map()
      for (const [key, rel] of [
        ['friends', 'friend'],
        ['incoming', 'pending_in'],
        ['outgoing', 'pending_out'],
      ])
        for (const player of friends[key]) relations.set(player.id, rel)
      for (const u of players) u.relation = relations.get(u.id)
      const self = account.getState().account?.id
      const roster = players.filter((u) => u.id !== self)
      if (self)
        roster.unshift({
          id: self,
          nickname: $('#nick span').textContent,
          avatarAt:
            new URL($('#accountAvatar').src || location.href).searchParams.get(
              'v',
            ) || '0',
          self: true,
        })
      const next = JSON.stringify(roster)
      if (roomLoaded && signature === next) return
      const entering = !roomLoaded
      roomLoaded = true
      signature = next
      list.classList.remove('loading')
      list.replaceChildren()
      if (!roster.length) {
        const empty = document.createElement('p')
        empty.className = 'roomEmpty' + (entering ? ' roomEnter' : '')
        empty.textContent = t('Здесь пока только вы')
        list.append(empty)
        return
      }
      roster.forEach((u, index) => {
        const row = document.createElement('div'),
          card = document.createElement('button')
        const name = document.createElement('span')
        name.textContent = u.nickname
        const av = avatar(u.id, u.avatarAt)
        const avImg = av.querySelector('img')
        if (avImg) {
          avImg.classList.add('fadeImg')
          if (avImg.complete && avImg.naturalWidth) avImg.classList.add('ready')
          else avImg.addEventListener('load', () => avImg.classList.add('ready'), { once: true })
        }
        card.append(av, name)
        card.onclick = () => open(u.id)
        if (entering) {
          row.className = 'roomEnter'
          row.style.setProperty('--delay', Math.min(index, 8) * 38 + 'ms')
        }
        row.append(card)
        if (u.self) {
          const tag = document.createElement('strong')
          tag.textContent = t('Вы')
          row.append(tag)
          row.classList.add('self')
        } else row.append(action(u))
        list.append(row)
      })
    } catch {
      if (current === generation) {
        signature = ''
        if (!roomLoaded) {
          list.classList.remove('loading')
          list.replaceChildren()
          const err = document.createElement('p')
          err.className = 'roomEmpty roomEnter'
          err.textContent = t('Не удалось загрузить')
          list.append(err)
        }
      }
    }
  }
  function room(visible) {
    close()
    clearInterval(timer)
    generation++
    panel.hidden = !visible
    if (!visible) {
      roomLoaded = false
      signature = ''
      return
    }
    roomLoaded = false
    signature = ''
    list.classList.add('loading')
    list.replaceChildren()
    const count = Math.max(1, Math.min(5, currentRoomNames().length || 2))
    for (let i = 0; i < count; i++) {
      const skel = document.createElement('div')
      skel.className = 'roomSkeleton'
      skel.style.setProperty('--delay', i * 55 + 'ms')
      skel.innerHTML = '<span class="skelUser"><i></i><span></span></span><b></b>'
      list.append(skel)
    }
    reset()
    loadRoom()
    timer = setInterval(() => {
      if (!document.hidden && mini.hidden) loadRoom()
    }, 6000)
  }
  return { close, room }
}
