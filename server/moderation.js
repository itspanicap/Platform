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
  d: 'д',
  e: 'е',
  f: 'ф',
  g: 'г',
  h: 'н',
  i: 'и',
  j: 'и',
  k: 'к',
  l: 'л',
  m: 'м',
  n: 'н',
  o: 'о',
  p: 'р',
  r: 'р',
  s: 'с',
  t: 'т',
  u: 'у',
  v: 'в',
  w: 'ш',
  x: 'х',
  y: 'у',
  z: 'з',
  ё: 'е',
  й: 'и',
  є: 'е',
  і: 'и',
  ї: 'и',
  ў: 'у',
  ү: 'у',
}

const TO_LATIN = {
  0: 'o',
  1: 'i',
  3: 'e',
  4: 'a',
  5: 's',
  6: 'b',
  7: 't',
  8: 'b',
  '@': 'a',
  $: 's',
  '!': 'i',
  а: 'a',
  в: 'b',
  е: 'e',
  ё: 'e',
  з: 'z',
  и: 'i',
  к: 'k',
  м: 'm',
  н: 'h',
  о: 'o',
  р: 'p',
  с: 'c',
  т: 't',
  у: 'y',
  х: 'x',
  і: 'i',
  ї: 'i',
}

// Normal words / stems that must never trigger false positives.
const SAFE_RU_PREFIXES = [
  'себе',
  'себя',
  'тебе',
  'тебя',
  'небе',
  'небо',
  'небес',
  'хлеб',
  'ребен',
  'ребят',
  'мебел',
  'стебел',
  'стебл',
  'лебед',
  'учеб',
  'потреб',
  'употреб',
  'колеб',
  'оскорб',
  'расслаб',
  'ослаб',
  'истреб',
  'углуб',
  'влюб',
  'заглуб',
  'подруб',
  'греб',
  'погреб',
  'треб',
  'щебен',
  'дебаг',
  'дебют',
  'веб',
  'кебаб',
  'серебр',
  'верблюд',
  'тереб',
  'ястреб',
  'жреб',
  'жереб',
  'огреб',
  'сгреб',
  'загреб',
  'выгреб',
  'прогреб',
  'рубл',
  'корабл',
  'грабл',
  'сабл',
  'вобл',
  'шабл',
  'ансамбл',
  'дирижабл',
  'дубл',
  'кабл',
  'пробл',
  'публ',
  'табл',
  'команд',
  'мандарин',
  'мандат',
  'мандолин',
  'норманд',
  'сосиск',
  'барсук',
  'сукно',
  'сукон',
  'суккул',
  'парикмахер',
  'херувим',
  'бухгалтер',
  'страхов',
  'страху',
  'подстраху',
  'застраху',
  'хулиган',
  'выхухол',
  'природ',
  'народ',
  'огород',
  'пород',
  'город',
  'урож',
  'скипидар',
  'эпидерм',
  'дрозд',
  'дрожж',
  'дрог',
  'дров',
  'дроб',
  'дротик',
  'законч',
  'оконч',
  'поконч',
  'кончик',
  'себастьян',
  'фагот',
]

const SAFE_EN_WORDS = new Set([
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
  'classical',
  'classify',
  'classroom',
  'grass',
  'glass',
  'glasses',
  'bass',
  'mass',
  'massive',
  'asset',
  'assets',
  'assess',
  'assessment',
  'assign',
  'assignment',
  'assist',
  'assistant',
  'assume',
  'assuming',
  'assure',
  'cassette',
  'embassy',
  'harass',
  'chassis',
  'molasses',
  'therapist',
  'therapy',
  'grape',
  'grapes',
  'drape',
  'drapes',
  'scrape',
  'scraped',
  'scraper',
  'trapeze',
  'raptor',
  'butter',
  'butterfly',
  'button',
  'buttons',
  'rebuttal',
  'cocktail',
  'peacock',
  'shuttle',
  'cockpit',
  'hancock',
  'hitchcock',
  'woodcock',
  'hello',
  'shell',
  'shelf',
  'shelter',
  'helium',
  'helmet',
  'document',
  'documents',
  'cucumber',
  'accumulate',
  'circumstance',
  'incumbent',
  'succumb',
  'scunthorpe',
  'title',
  'titles',
  'stitch',
  'pitch',
  'witch',
  'switch',
  'twitch',
  'kitchen',
  'ditch',
  'hitch',
  'snitch',
  'glitch',
  'rich',
  'which',
  'dickens',
  'benedict',
  'predict',
  'verdict',
  'addict',
  'dictionary',
  'contradict',
  'indicate',
  'vindicate',
  'analysis',
  'analyze',
  'analyst',
  'analog',
  'analogy',
  'canal',
  'banal',
  'final',
  'penal',
  'signal',
  'journal',
  'arsenal',
  'parse',
  'coarse',
  'hoarse',
  'rehearse',
  'hearse',
  'night',
  'knight',
  'midnight',
  'tonight',
  'snigger',
  'bigger',
  'trigger',
  'digger',
  'vigor',
  'figure',
  'spicy',
  'spice',
  'auspicious',
  'suspicious',
  'despicable',
  'conspicuous',
  'think',
  'blink',
  'drink',
  'pink',
  'sink',
  'link',
  'wink',
  'slush',
  'flush',
  'blush',
  'plush',
  'crush',
  'brush',
  'push',
  'bush',
  'rush',
  'mush',
  'hush',
  'gush',
  'slump',
  'slumber',
  'slur',
  'slurp',
  'sebe',
])

const RU_WORD_PATTERNS = [
  // хуй / хуе / хуя / хуи / хер
  /^(?:[оа]ху[иеяю]|наху[иеяю]|поху[иеяю]|заху[иеяю]|ниху[иеяю]|доху[иеяю]|отху[иеяю]|разху[иеяю]|расху[иеяю]|приху[иеяю]|переху[иеяю]|уху[иеяю]|ху[иеяю])[а-я]*$/i,
  /хуи|хуе[бвглмнпрстфхцчшщ]|хуя[кчрнлт]|хуил[аоуе]|хуин[яюие]|хули/i,
  /^(?:нах|пох|нахер[а-я]*|похер[а-я]*|дохер[а-я]*|охер[а-я]*|ахер[а-я]*|херн[а-я]*|хер[ауеоы]?|херет[а-я]*|херов[а-я]*)$/i,
  // пизд
  /пизд[а-я]*|спизж[а-я]*|пизж[а-я]*|^(?:пздц|пзд)$/i,
  // еб / ёб (carefully anchored to avoid себе/тебе/небе/хлеб/ребенок/мебель/учебник)
  /^(?:еб|еба[а-я]*|ебе[тшм][а-я]*|еб[иуоы][а-я]*|ебл[а-я]*|ебн[а-я]*|ебс[а-я]*|ебт[а-я]*|епт[а-я]*)$/i,
  /^(?:за|на|по|у|вы|от|об|в|до|про|пере|при|раз|рас|из|ис|под|над|со|с[ъь])[ъь]?еб[а-я]*$/i,
  /^(?:себал[а-я]*|себат[а-я]*|себис[а-я]*|себыв[а-я]*|себн[а-я]*|себан[а-я]*)$/i,
  /долбоеб|мозгоеб|рукоеб|мудоеб|хуееб|пиздоеб|еблан|ебанат|ебану|ебать|ебаш|ебуч|еблив|ебыр|ебарь|ебтвою|ептваю|ептвою/i,
  // бля
  /^(?:бля|блят[а-я]*|бляд[а-я]*|блд|блэт|блях[а-я]*|выбляд[а-я]*|отбляд[а-я]*|забляд[а-я]*|разбляд[а-я]*)$/i,
  // сука / сучка
  /^(?:с+ук[аиуое][а-я]*|с+уч[аиеоук][а-я]*|ссук[а-я]*|сучар[а-я]*|сученок[а-я]*)$/i,
  // пидор / педик / гондон / мудак / шлюха / ублюдок / мразь / чмо
  /пид[аоеу]?р[а-я]*|педик[а-я]*|педераст[а-я]*/i,
  /г[ао]ндон[а-я]*|муд[аиое][кчлвз][а-я]*|шлюх[а-я]*|шлюшк[а-я]*|шалав[а-я]*|проститут[а-я]*/i,
  /ублюд[а-я]*|выблюд[а-я]*|вырод[а-я]*|мраз[ьией][а-я]*|^(?:чмо|чмош[а-я]*|падл[а-я]*|дебил[а-я]*|даун[а-я]*|урод[а-я]*)$/i,
  // говно / дерьмо / жопа / срать
  /г[ао]вн[а-я]*|дерьм[а-я]*|дерм[аоуе][а-я]*|жоп[ауеоыин][а-я]*/i,
  /^(?:срат[а-я]*|срал[а-я]*|сран[а-я]*|сру[тш]?|срет[а-я]*|срач[а-я]*|наср[а-я]*|обоср[а-я]*|выср[а-я]*|уср[а-я]*|заср[а-я]*|проср[а-я]*|отср[а-я]*|подср[а-я]*)$/i,
  // sexual / anatomical / slurs
  /залуп[а-я]*|порн[оуа][а-я]*|хента[ия][а-я]*|дроч[а-я]*|сперм[а-я]*|клитор[а-я]*|вагин[а-я]*|пенис[а-я]*|минет[а-я]*|отсос[а-я]*/i,
  /^(?:соси|сосат[а-я]*|сосал[а-я]*|член[а-я]*|анал[а-я]*|трах[аеиоу][а-я]*|трахн[а-я]*|вытрах[а-я]*|оттрах[а-я]*|перетрах[а-я]*|сиськ[а-я]*|сисек|титьк[а-я]*|титек|манд[ауеоы][а-я]*|письк[а-я]*)$/i,
  /^(?:жид[аыоуе]?|чурк[аиуео][а-я]*|хач[аиуе]?|ниг+ер[а-я]*|негр[а-я]*|нацист[а-я]*|гитлер[а-я]*|фашист[а-я]*)$/i,
]

const EN_WORD_PATTERNS = [
  /^(?:f+u+c*k+|f+c+k+|f+u+k+|f+v+c*k+|p+h+u+c*k+|m+o+t+h+e+r+f+u+c*k+|m+f+e+r+)[a-z0-9]*$/i,
  /^(?:s+h+i+t+|b+u+l+l+s+h+i+t+|d+i+p+s+h+i+t+|h+o+r+s+e+s+h+i+t+|a+p+e+s+h+i+t+)[a-z0-9]*$/i,
  /^(?:b+i+t+c+h+|b+i+a+t+c+h+|s+o+n+o+f+a+b+i+t+c+h+)[a-z0-9]*$/i,
  /^(?:a+s+s+|a+s+s+h+o+l+e+|a+s+s+w+i+p+e+|a+s+s+h+a+t+|d+u+m+b+a+s+s+|j+a+c+k+a+s+s+|b+a+d+a+s+s+|f+a+t+a+s+s+|s+m+a+r+t+a+s+s+|a+r+s+e+h*o*l*e*)s?$/i,
  /^(?:c+u+n+t+|d+i+c+k+|c+o+c+k+|p+u+s+s+y+|p+u+s+s+i+e+s+|p+r+i+c+k+|t+w+a+t+|w+a+n+k+e*r*|b+o+l+l+o+c+k+)[a-z0-9]*$/i,
  /^(?:w+h+o+r+e+s*|s+l+u+t+s*|s+l+u+t+t+y+|b+a+s+t+a+r+d+s*|d+o+u+c+h+e+b*a*g*s*|s+c+u+m+b+a+g+s*|h+o+o+k+e+r+s*|s+k+a+n+k+s*)$/i,
  /^(?:n+i+g+g+[aeo]+r*s*|n+i+g+a+s*|n+e+g+r+o+e*s*|f+a+g+g*o+t+s*|f+a+g+s*|r+e+t+a+r+d+e*d*s*|k+i+k+e+s*|s+p+i+c+s*|c+h+i+n+k+s*|t+r+a+n+n+y+|t+r+a+n+n+i+e+s*|n+a+z+i+s*|h+i+t+l+e+r+)$/i,
  /^(?:p+o+r+n+o*|h+e+n+t+a+i+|p+e+n+i+s+e*s*|v+a+g+i+n+a+s*|c+l+i+t+o*r*i*s*|d+i+l+d+o+s*|a+n+a+l+|c+u+m+s*|c+u+m+m+i+n+g+|j+i+z+z+|b+l+o+w+j+o+b+s*|h+a+n+d+j+o+b+s*|m+i+l+f+s*|o+r+g+a+s+m+s*|m+a+s+t+u+r+b+a+t+[a-z]*|r+a+p+e+d*|r+a+p+i+s+t+s*|r+a+p+i+n+g+|t+i+t+s+|t+i+t+t+i+e+s+|b+o+o+b+s+|b+o+o+b+i+e+s+|j+e+r+k+o+f+f+|j+a+c+k+o+f+f+)$/i,
  /^(?:s+t+f+u+|g+t+f+o+|w+t+f+|k+y+s+|l+m+f+a+o+)$/i,
  // Russian translit typed in Latin
  /^(?:[oa]?[xh]u+[iyje][a-z]*|na[xh]u+[iyje]?[a-z]*|po[xh]u+[iyje]?[a-z]*|ni[xh]u+[iyje][a-z]*|pizd[a-z]*|ebat[a-z]*|ebal[a-z]*|eblan[a-z]*|zaeb[a-z]*|naeb[a-z]*|poeb[a-z]*|ueb[a-z]*|dolboeb[a-z]*|blya[td]?[a-z]*|blyat[a-z]*|blyad[a-z]*|suka[a-z]*|cyka[a-z]*|suchka[a-z]*|pid[aoe]?r[a-z]*|g[ao]ndon[a-z]*|shly?uha[a-z]*|mudak[a-z]*|g[ao]vno[a-z]*|zalupa[a-z]*|droch[a-z]*|otsos[a-z]*)$/i,
]

// Unambiguous compound/split roots checked across adjacent token pairs (e.g. "на хуй", "f uck", "пиз дец")
const PAIR_RU_PATTERNS = [
  /^(?:наху[иеяю]|поху[иеяю]|ниху[иеяю]|охуе|ахуе|пизд|блят|бляд|долбоеб|еблан|ебать|ебану|заеб|наеб|уеб|выеб|съеб|пидор|пидар|гандон|гондон|шлюх|мудак|залуп|отсос|дроч)/i,
]
const PAIR_EN_PATTERNS = [
  /^(?:fuck|motherfuck|shit|bullshit|bitch|asshole|cunt|nigg|faggot|whore|blowjob|handjob|pussy|dickhead|cocksuck|retard|pizd|blyat|blyad|nahuy|pohuy|dolboeb)/i,
]

const CONTACT_PATTERNS = [
  /https?:\/\//i,
  /\bwww\./i,
  /\b[a-z0-9-]+\.(?:com|ru|net|org|io|gg|me|tv|xyz|site|online|info|dev|fun|pages\.dev|github\.io)\b/i,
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

function stripInvisible(text) {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '')
}

function mapChars(text, map) {
  let out = ''
  for (const ch of text.toLowerCase()) out += map[ch] || ch
  return out
}

function isSafeRu(ruWord) {
  for (const prefix of SAFE_RU_PREFIXES) {
    if (ruWord === prefix || ruWord.startsWith(prefix)) return true
  }
  return false
}

function checkSingleWord(rawWord) {
  if (!rawWord) return false
  const lower = rawWord.toLowerCase()
  if (/^pass[0-9]+!?$/.test(lower) || SAFE_EN_WORDS.has(lower)) return false

  const ruRaw = mapChars(lower, TO_CYRILLIC).replace(/[^а-я]/g, '')
  const enRaw = mapChars(lower, TO_LATIN).replace(/[^a-z]/g, '')

  if (ruRaw) {
    const ru2 = ruRaw.replace(/(.)\1{2,}/g, '$1$1')
    const ru1 = ruRaw.replace(/(.)\1+/g, '$1')
    if (!isSafeRu(ruRaw) && !isSafeRu(ru2) && !isSafeRu(ru1)) {
      if (RU_WORD_PATTERNS.some((re) => re.test(ru2) || re.test(ru1))) return true
    }
  }

  if (enRaw) {
    const en2 = enRaw.replace(/(.)\1{2,}/g, '$1$1')
    const en1 = enRaw.replace(/(.)\1+/g, '$1')
    if (!SAFE_EN_WORDS.has(enRaw) && !SAFE_EN_WORDS.has(en2) && !SAFE_EN_WORDS.has(en1)) {
      if (EN_WORD_PATTERNS.some((re) => re.test(en2) || re.test(en1))) return true
    }
  }

  return false
}

function hasProfanity(rawText) {
  const cleaned = stripInvisible(rawText).toLowerCase()

  // 1. Check whitespace-delimited tokens with internal obfuscation punctuation stripped (e.g. "f.u.c.k", "б*л*я*т*ь")
  const spaceTokens = cleaned.split(/\s+/).filter(Boolean)
  const strippedTokens = []
  for (const tok of spaceTokens) {
    const joined = tok.replace(/[.,\-_*+=~`'"/:;\\|!?()[\]{}<>]+/g, '')
    if (joined) {
      strippedTokens.push(joined)
      if (checkSingleWord(joined)) return true
    }
    // Also split on punctuation in case two words are glued by comma/period ("привет,сука")
    const parts = tok.split(/[^а-яa-z0-9@$!]+/i).filter(Boolean)
    if (parts.length > 1) {
      for (const part of parts) {
        if (checkSingleWord(part)) return true
      }
    }
  }

  // 2. Check runs of short tokens (length 1-2) to catch spaced-out profanity like "б л я т ь", "f u c k", "х у й", "с у к а"
  let run = ''
  let runCount = 0
  const flushRun = () => {
    if (runCount >= 2 && run.length >= 3) {
      if (checkSingleWord(run)) return true
    }
    run = ''
    runCount = 0
    return false
  }
  for (const tok of strippedTokens) {
    if (tok.length <= 2) {
      run += tok
      runCount++
    } else {
      if (flushRun()) return true
    }
  }
  if (flushRun()) return true

  // 3. Check adjacent token pairs for split hard profanity (e.g. "на хуй", "пиз дец", "fu ck", "mother fucker")
  for (let i = 0; i + 1 < strippedTokens.length; i++) {
    const pair = strippedTokens[i] + strippedTokens[i + 1]
    const ruPair = mapChars(pair, TO_CYRILLIC)
      .replace(/[^а-я]/g, '')
      .replace(/(.)\1{2,}/g, '$1$1')
    const enPair = mapChars(pair, TO_LATIN)
      .replace(/[^a-z]/g, '')
      .replace(/(.)\1{2,}/g, '$1$1')
    if (ruPair && !isSafeRu(ruPair) && PAIR_RU_PATTERNS.some((re) => re.test(ruPair))) {
      return true
    }
    if (enPair && !SAFE_EN_WORDS.has(enPair) && PAIR_EN_PATTERNS.some((re) => re.test(enPair))) {
      return true
    }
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
