import crypto from 'node:crypto'

const NODEY_HASH =
  process.env.NODEY_SECRET_HASH ||
  'a1234fbd36c8c418d0c953349cc70f395a23736d79c976eba9ba619897564487'
const TOKEN_SECRET =
  process.env.BOPIKO_TOKEN_SECRET ||
  crypto.createHash('sha256').update(NODEY_HASH + ':bopiko-verified').digest()

export function signVerified(name) {
  return crypto.createHmac('sha256', TOKEN_SECRET).update(name).digest('hex')
}

export function verifyToken(name, token) {
  if (typeof name !== 'string' || typeof token !== 'string' || !token) return false
  const expected = signVerified(name)
  if (expected.length !== token.length) return false
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(token))
}

const TO_CYRILLIC = {
  0: 'о',
  1: 'и',
  3: 'е',
  4: 'а',
  5: 'с',
  6: 'б',
  7: 'т',
  8: 'в',
  '@': 'а',
  $: 'с',
  '!': 'и',
  a: 'а',
  b: 'б',
  c: 'с',
  e: 'е',
  h: 'н',
  k: 'к',
  m: 'м',
  o: 'о',
  p: 'р',
  t: 'т',
  x: 'х',
  y: 'у',
  u: 'у',
}

const TO_LATIN = {
  0: 'o',
  1: 'i',
  3: 'e',
  4: 'a',
  5: 's',
  7: 't',
  '@': 'a',
  $: 's',
  '!': 'i',
  а: 'a',
  в: 'b',
  е: 'e',
  ё: 'e',
  к: 'k',
  м: 'm',
  н: 'h',
  о: 'o',
  р: 'p',
  с: 'c',
  т: 't',
  у: 'y',
  х: 'x',
}

const WHITELIST = new Set([
  'страхование',
  'страховка',
  'страхуй',
  'страховой',
  'рубль',
  'рубля',
  'рублей',
  'рублях',
  'колебание',
  'колебания',
  'употреблять',
  'оскорблять',
  'расслаблять',
  'стебель',
  'сабля',
  'хлеб',
  'хлеба',
  'ястреб',
  'теребить',
  'гребля',
  'шаблон',
  'мандарин',
  'мандаринка',
  'сукно',
  'барсук',
  'хулиган',
  'pass',
  'passed',
  'passing',
  'passive',
  'passport',
  'password',
  'compass',
  'class',
  'classes',
  'classic',
  'grass',
  'glass',
  'glasses',
  'bass',
  'mass',
  'massive',
  'asset',
  'assets',
  'assess',
  'assign',
  'assist',
  'assistant',
  'assume',
  'therapist',
  'butter',
  'butterfly',
  'button',
  'cocktail',
  'peacock',
  'shuttle',
  'hello',
  'document',
])

const RU_PATTERNS = [
  /(?:^|[^а-яa-z0-9])(?:[оа]?[хx][уy][иеёяюj][а-яa-z0-9]*)/i,
  /(?:[нn][аa][хx][уy][иеёяюj][а-яa-z0-9]*)/i,
  /(?:^|[^а-яa-z0-9])(?:[нn][аa][хx])(?:$|[^а-яa-z0-9])/i,
  /(?:[нn][аa][хx][еe][рr][а-яa-z0-9]*)/i,
  /(?:^|[^а-яa-z0-9])(?:[пp][оo][хx])(?:$|[^а-яa-z0-9])/i,
  /(?:[пp][оo][хx][уy][иеёяюj][а-яa-z0-9]*)/i,
  /(?:[нn][иe][хx][уy][иеёяюj][а-яa-z0-9]*)/i,
  /(?:[хx][уy][еe][вv][а-яa-z0-9]*)/i,
  /(?:[хx][уy][иeё]?[лl][а-яa-z0-9]*)/i,
  /(?:[хx][уy][иe][щs][а-яa-z0-9]*)/i,
  /(?:[хx][уy][йj])/i,
  /(?:[пp][иeе][зz][дd][а-яa-z0-9]*)/i,
  /(?:[еeё][бb][а-яa-z0-9]*[тлщнсвк])/i,
  /(?:[еeё][бb][уy][а-яa-z0-9]*)/i,
  /(?:[еeё][бb][аa][тлнвк][а-яa-z0-9]*)/i,
  /(?:[еeё][бb][лl][а-яa-z0-9]*)/i,
  /(?:[дd][оo][лl][бb][оo][еeё][бb][а-яa-z0-9]*)/i,
  /(?:[зz][аa][еeё][бb][а-яa-z0-9]*)/i,
  /(?:[уu][еeё][бb][а-яa-z0-9]*)/i,
  /(?:[вv][ыy][еeё][бb][а-яa-z0-9]*)/i,
  /(?:[оo][тt][еeё][бb][а-яa-z0-9]*)/i,
  /(?:[сs][ъь]?[еeё][бb][а-яa-z0-9]*)/i,
  /(?:[пp][еe][рr][еe][еeё][бb][а-яa-z0-9]*)/i,
  /(?:[пp][оo][еeё][бb][а-яa-z0-9]*)/i,
  /(?:[пp][рr][иe][еeё][бb][а-яa-z0-9]*)/i,
  /(?:[нn][аa][еeё][бb][а-яa-z0-9]*)/i,
  /(?:^|[^а-яa-z0-9])(?:[бb][лl][яy][тдtd][а-яa-z0-9]*)/i,
  /(?:^|[^а-яa-z0-9])(?:[бb][лl][яy](?:[^\w]|$))/i,
  /(?:^|[^а-яa-z0-9])(?:[сs]+[уy][кk][аиеоуyе][а-яa-z0-9]*)/i,
  /(?:^|[^а-яa-z0-9])(?:[сs]+[уy][чc][кk][а-яa-z0-9]*)/i,
  /(?:[гg][аaоo][вv][нn][а-яa-z0-9]*)/i,
  /(?:[шsh][лl][юu][хx][а-яa-z0-9]*)/i,
  /(?:[пp][иe][дd][оoеeаa][рr][а-яa-z0-9]*)/i,
  /(?:[гg][аaоo][нn][дd][оo][нn][а-яa-z0-9]*)/i,
  /(?:[мm][уy][дd][аaиeоo][кkлlвv][а-яa-z0-9]*)/i,
  /(?:[уu][бb][лl][юu][дd][а-яa-z0-9]*)/i,
]

const EN_PATTERNS = [
  /\b(?:f+u+c*k+|f+c+k+|f+u+k+|m+o+t+h+e+r+f+u+c*k+)[a-z0-9]*/i,
  /\b(?:s+h+i+t+|b+u+l+l+s+h+i+t+|d+i+p+s+h+i+t+)[a-z0-9]*/i,
  /\b(?:b+i+t+c+h+)[a-z0-9]*/i,
  /\b(?:a+s+s+h+o+l+e+|d+u+m+b+a+s+s+|j+a+c+k+a+s+s+)\b/i,
  /\b(?:c+u+n+t+|n+i+g+g+[ae3]+r*|f+a+g+g*o+t+|w+h+o+r+e+|s+l+u+t+)\b/i,
]

const CONTACT_PATTERNS = [
  /https?:\/\//i,
  /\bwww\./i,
  /\b[a-z0-9-]+\.(?:com|ru|net|org|io|gg|me|tv|xyz|site|online|info|dev|pages\.dev|github\.io)\b/i,
  /\b(?:t\.me|tg\.me|discord\.gg|vk\.com|wa\.me)\b/i,
  /(?:^|\s)@[a-z0-9_]{3,}/i,
  /(?:\+?\d[\d\s\-()]{8,}\d)/,
]

const RESERVED_NAMES = new Set([
  'admin',
  'administrator',
  'moderator',
  'mod',
  'bopiko',
  'meowbo',
  'system',
  'server',
  'owner',
  'staff',
  'support',
  'админ',
  'администратор',
  'модератор',
  'система',
  'сервер',
  'nodey',
])

function mapChars(text, map) {
  let out = ''
  for (const ch of text.toLowerCase()) out += map[ch] || ch
  return out
}

function hasProfanity(text) {
  const words = text
    .toLowerCase()
    .split(/[^а-яёa-z0-9@$!]+/i)
    .filter(Boolean)
  for (const word of words) {
    if (WHITELIST.has(word)) continue
    const ru = mapChars(word, TO_CYRILLIC)
      .replace(/ё/g, 'е')
      .replace(/й/g, 'и')
      .replace(/(.)\1{2,}/g, '$1$1')
    const en = mapChars(word, TO_LATIN).replace(/(.)\1{2,}/g, '$1$1')
    if (RU_PATTERNS.some((re) => re.test(ru))) return true
    if (EN_PATTERNS.some((re) => re.test(en))) return true
  }
  const squashedRu = mapChars(
    text.replace(/[\s.,\-_*+=~`'"/:;\\]+/g, ''),
    TO_CYRILLIC,
  )
    .replace(/ё/g, 'е')
    .replace(/й/g, 'и')
    .replace(/(.)\1{2,}/g, '$1$1')
  if (!WHITELIST.has(text.trim().toLowerCase())) {
    if (RU_PATTERNS.some((re) => re.test(squashedRu))) return true
  }
  return false
}

function hasContact(text) {
  return CONTACT_PATTERNS.some((re) => re.test(text))
}

export function validateNickname(raw) {
  if (typeof raw !== 'string') return { error: 'length' }
  const value = raw.replace(/\s+/g, ' ').trim()
  if (value.length < 1 || value.length > 64) return { error: 'length' }

  // Secret server-only verification for the reserved Nodey handle
  const nodeyMatch = /^nodey(?:\s+(.+))?$/i.exec(value)
  if (nodeyMatch) {
    const secret = nodeyMatch[1]
    if (!secret) return { error: 'reserved' }
    const digest = crypto.createHash('sha256').update(secret).digest('hex')
    if (digest === NODEY_HASH) {
      return { value: 'Nodey', verified: true }
    }
    return { error: 'reserved' }
  }

  if (value.length > 16) return { error: 'length' }
  if (hasContact(value)) return { error: 'contact' }
  if (!/^[\p{L}\p{N}_.\- ]+$/u.test(value)) return { error: 'symbols' }
  if (RESERVED_NAMES.has(value.toLowerCase())) return { error: 'reserved' }
  if (hasProfanity(value)) return { error: 'language' }
  return { value }
}

export function validateChat(raw) {
  if (typeof raw !== 'string') return { error: 'length' }
  const value = raw.replace(/\s+/g, ' ').trim()
  if (value.length < 1 || value.length > 160) return { error: 'length' }
  if (hasContact(value)) return { error: 'contact' }
  if (hasProfanity(value)) return { error: 'language' }
  return { value }
}
