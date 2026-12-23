import { bats, exchange, readHunt, tokenPacks, winTokens } from '../server/hunt-economy.js'
import { local as localStorage } from './storage.js'
export const faceSlots = ['eyeStyle', 'brows', 'mark', 'moustache', 'beard']

const frames = [
  ['gold', 'Золото'],
  ['white', 'Белый'],
  ['black', 'Чёрный'],
]
// Variants belong to their parent purchase. Keep each preference when unequipped.
export const variants = {
  wire: { key: 'wireTone', options: frames },
  square: { key: 'squareTone', options: frames },
  wings: { key: 'wingTone', options: frames.slice(1) },
  phones: {
    key: 'onNeck',
    options: [
      [false, 'На голове'],
      [true, 'На шее'],
    ],
  },
}
export function variantCard(id, index) {
  return index === 0 && id !== 'phones' ? id : id + '-' + index
}

export const items = [
  { id: 'wire', slot: 'eyes', name: 'Круглая оправа', price: 45 },
  { id: 'square', slot: 'eyes', name: 'Прямоугольная оправа', price: 45 },
  { id: 'sparks', slot: 'ears', name: 'Рожки «Бенгальские огни»', price: 95 },
  { id: 'ushanka', slot: 'hat', name: 'Ушанка «Полярная ночь»', price: 70 },
  { id: 'boba', slot: 'treat', name: 'Бабл-ти «Карамель»', price: 40 },
  { id: 'lolly', slot: 'treat', name: 'Леденец «Спираль»', price: 30 },
  { id: 'festoon', slot: 'wrap', name: 'Гирлянда «Огоньки»', price: 75 },
  { id: 'chain', slot: 'wrap', name: 'Золотая цепь', price: 60 },
  { id: 'wings', slot: 'bag', name: 'Ангельские крылья', price: 120 },
  { id: 'bee', slot: 'pet', name: 'Пчёлка «Мёд»', price: 90 },
  { id: 'board', slot: 'bag', name: 'Скейт «Meowbo»', price: 65 },
  { id: 'pretzel', slot: 'bag', name: 'Солёный крендель', price: 45 },
  { id: 'pillow', slot: 'bag', name: 'Подушка «Сердце»', price: 70 },
  { id: 'cane', slot: 'bag', name: 'Карамельная трость', price: 45 },
  { id: 'guitar', slot: 'bag', name: 'Гитара «Жемчуг»', price: 85 },
  { id: 'longlocs', slot: 'hair', name: 'Длинные дреды «Золото»', price: 95 },
  { id: 'ribbon', slot: 'hair', name: 'Высокий хвост «Каскад»', price: 85 },
  { id: 'highfade', slot: 'hair', name: 'Высокий фейд', price: 70 },
  { id: 'wolf', slot: 'hair', name: 'Вулф-кат', price: 90 },
  { id: 'static', slot: 'hair', name: 'Взъерошенный «Разряд»', price: 95 },
  { id: 'locs', slot: 'hair', name: 'Короткие дреды', price: 80 },
  { id: 'orbit', slot: 'shirt', name: 'Свитшот ORBIT', price: 60 },
  { id: 'rush', slot: 'shirt', name: 'Олимпийка RUSH', price: 65 },
  { id: 'neko', slot: 'shirt', name: 'Свитшот NEKO', price: 55 },
  { id: 'drift', slot: 'shirt', name: 'Худи DRIFT', price: 70 },
  { id: 'cosmos', slot: 'pants', name: 'Джинсы «Галактика»', price: 55 },
  { id: 'blaze', slot: 'pants', name: 'Брюки «Пламя»', price: 55 },
  { id: 'tide', slot: 'pants', name: 'Клёш «Прибой»', price: 50 },
  { id: 'rally', slot: 'pants', name: 'Штаны «Ралли»', price: 50 },
  { id: 'burger', slot: 'bag', name: 'Рюкзак «Бургер»', price: 75 },
  { id: 'arcade', slot: 'bag', name: 'Рюкзак «Аркада»', price: 70 },
  { id: 'jetpack', slot: 'bag', name: 'Реактивный ранец', price: 85 },
  { id: 'pixel', slot: 'eyes', name: 'Очки «Пиксель»', price: 50 },
  { id: 'classic', slot: 'eyeStyle', name: 'Классические глаза', price: 0 },
  { id: 'dreamy', slot: 'eyeStyle', name: 'Сонный взгляд', price: 10 },
  { id: 'feline', slot: 'eyeStyle', name: 'Кошачий взгляд', price: 10 },
  { id: 'starry', slot: 'eyeStyle', name: 'Звёздный взгляд', price: 25 },
  { id: 'blank', slot: 'eyeStyle', name: 'Без глаз', price: 10 },
  { id: 'soft', slot: 'brows', name: 'Мягкие брови', price: 0 },
  { id: 'bold', slot: 'brows', name: 'Брови с изломом', price: 10 },
  { id: 'scar', slot: 'mark', name: 'Шрам', price: 10 },
  { id: 'freckles', slot: 'mark', name: 'Веснушки', price: 0 },
  { id: 'curl', slot: 'moustache', name: 'Закрученные усы', price: 15 },
  { id: 'stubble', slot: 'beard', name: 'Щетина', price: 10 },
  { id: 'trim', slot: 'beard', name: 'Короткая борода', price: 15 },
  { id: 'lumber', slot: 'beard', name: 'Пышная борода', price: 30 },
  { id: 'santaBeard', slot: 'beard', name: 'Борода Санты', price: 40 },
  { id: 'onyx', slot: 'shirt', name: 'Чёрный свитер', price: 40 },
  { id: 'coal', slot: 'shirt', name: 'Чёрный вязаный свитер', price: 55 },
  { id: 'ash', slot: 'pants', name: 'Прямые штаны «Дым»', price: 55 },
  { id: 'midnight', slot: 'shirt', name: 'Чёрное худи на молнии', price: 60 },
  { id: 'phones', slot: 'audio', name: 'Белые AirPods Max', price: 75 },
  { id: 'sprint', slot: 'pants', name: 'Трико «Спринт»', price: 35 },
  { id: 'hearts', slot: 'eyes', name: 'Очки «Сердечки»', price: 45 },
  { id: 'cable', slot: 'shirt', name: 'Вязаный свитер «Ваниль»', price: 55 },
  { id: 'biscuit', slot: 'pants', name: 'Вязаные штаны «Печенье»', price: 45 },
  { id: 'bearpack', slot: 'bag', name: 'Рюкзак «Мишка»', price: 75 },
  { id: 'skater', slot: 'pants', name: 'Джинсы «Скейт»', price: 50 },
  { id: 'club', slot: 'shirt', name: 'Бомбер «Колледж»', price: 65 },
  { id: 'sling', slot: 'bag', name: 'Сумка «Курьер»', price: 45 },
  { id: 'flare', slot: 'pants', name: 'Клёш «Комета»', price: 50 },
  { id: 'rosebag', slot: 'bag', name: 'Сумка «Сакура»', price: 55 },
  { id: 'hoops', slot: 'pants', name: 'Баскетбольные шорты', price: 30 },
  { id: 'wine', slot: 'shirt', name: 'Вязаный свитер «Вишня»', price: 55 },
  { id: 'hike', slot: 'bag', name: 'Рюкзак «Поход»', price: 65 },
  { id: 'slate', slot: 'pants', name: 'Брюки «Графит»', price: 45 },
  { id: 'coils', slot: 'hair', name: 'Свободные кудри', price: 80 },
  { id: 'astro', slot: 'shirt', name: 'Котмонавт', price: 45 },
  { id: 'braids', slot: 'hair', name: 'Косы «Аврора»', price: 100 },
  { id: 'frog', slot: 'hat', name: 'Панама «Ква»', price: 65 },
  { id: 'plum', slot: 'shirt', name: 'Худи «Слива»', price: 70 },
  { id: 'cargo', slot: 'pants', name: 'Карго «Хаки»', price: 55 },
  { id: 'bob', slot: 'hair', name: 'Каре', price: 0 },
  { id: 'cap', slot: 'hat', name: 'Кепка «Орбита»', price: 45 },
  { id: 'quiff', slot: 'hair', name: 'Боковой пробор', price: 70 },
  { id: 'mint', slot: 'shirt', name: 'Худи «Мята»', price: 70 },
  { id: 'ringlets', slot: 'hair', name: 'Кудри «Спираль»', price: 95 },
  { id: 'sand', slot: 'pants', name: 'Карго «Дюны»', price: 55 },
  { id: 'beanie', slot: 'hat', name: 'Шапка «Мандарин»', price: 35 },
  { id: 'sunset', slot: 'shirt', name: 'Футболка «Закат»', price: 35 },
  { id: 'alpine', slot: 'shirt', name: 'Свитер «Альпы»', price: 60 },
  { id: 'track', slot: 'pants', name: 'Джоггеры «Спорт»', price: 40 },
  { id: 'berry', slot: 'shirt', name: 'Футболка «Ягодка»', price: 35 },
  { id: 'bucket', slot: 'hat', name: 'Панама «Ромашка»', price: 50 },
  { id: 'ember', slot: 'shirt', name: 'Худи «Искра»', price: 70 },
  { id: 'lavender', slot: 'pants', name: 'Сиреневые джоггеры', price: 40 },
  { id: 'noir', slot: 'hat', name: 'Шляпа «Нуар»', price: 60 },
  { id: 'sorbet', slot: 'shirt', name: 'Свитер «Сорбет»', price: 50 },
  { id: 'matcha', slot: 'shirt', name: 'Свитер «Матча»', price: 50 },
  { id: 'ice', slot: 'pants', name: 'Светлые джинсы', price: 30 },
  { id: 'sky', slot: 'shirt', name: 'Футболка «Небо»', price: 0 },
  { id: 'denim', slot: 'pants', name: 'Синие джинсы', price: 0 },
  { id: 'white', slot: 'shirt', name: 'Белая футболка', price: 40 },
  { id: 'black', slot: 'shirt', name: 'Чёрная футболка', price: 40 },
  { id: 'jeans', slot: 'pants', name: 'Чёрные джинсы', price: 60 },
  { id: 'round', slot: 'eyes', name: 'Круглые очки', price: 80 },
  { id: 'shades', slot: 'eyes', name: 'Очки «Ночь»', price: 75 },
  { id: 'wave', slot: 'hair', name: 'Вихрь', price: 0 },
  { id: 'fluffy', slot: 'hair', name: 'Облачко', price: 120 },
  { id: 'frost', slot: 'hair', name: 'Иней', price: 150 },
  { id: 'silk', slot: 'hair', name: 'Длинные волны', price: 150 },
  { id: 'tails', slot: 'hair', name: 'Два хвостика', price: 150 },
  { id: 'kitty', slot: 'ears', name: 'Кошачьи ушки', price: 90 },
  { id: 'hat', slot: 'hat', name: 'Праздничная шапка', price: 55 },
  { id: 'tieBlack', slot: 'neck', name: 'Чёрный галстук', price: 35 },
  { id: 'tieWhite', slot: 'neck', name: 'Белый галстук', price: 35 },
  { id: 'tieRed', slot: 'neck', name: 'Красный галстук', price: 35 },
  { id: 'scarf', slot: 'neck', name: 'Полосатый шарф', price: 65 },
]

const dyes =
  '26232b 48332f 714533 a46742 c28755 e6b977 f5dfa8 f5f2e9 ffffff 101016 e44447 f97834 ff80ba a865ec 5967ef 39b8ff 1cc5a9 74bf48'.split(
    ' ',
  )

export const colors = {
  eyeColor:
    '794d49 373449 d18a38 4bb687 29c6d8 4286ec 9c60ea f16baa c5d4e5'.split(' '),
  skin: 'ffffff fff0df ffdabf efba94 d7976c b77550 915537 673a2a 42261f 17161d ffbe09 ff9364 f689a2 d19bff 8f9cff 72d5ff 65dbba b3e575'.split(
    ' ',
  ),
  hairColor: dyes,
  beardColor: dyes,
}

export function readOutfit(saved) {
  const outfit = {
    skin: 'ffdabf',
    eyeColor: colors.eyeColor[0],
    eyeStyle: 'classic',
    hairColor: '714533',
    hair: 'wave',
    shirt: 'sky',
    pants: 'denim',
    hat: null,
  }
  for (const { key, options } of Object.values(variants))
    outfit[key] = options.some(([value]) => value === saved?.[key])
      ? saved[key]
      : options[0][0]
  for (const [key, palette] of Object.entries(colors))
    if (palette.includes(saved?.[key])) outfit[key] = saved[key]
  for (const { slot, id } of items)
    if (saved?.[slot] === id || saved?.[slot] === null)
      outfit[slot] = saved[slot]
  outfit.eyeStyle ??= 'classic'
  outfit.beardColor ??= outfit.hairColor
  return outfit
}

export const adCoins = 10
export const adCooldown = 4 * 60 * 1000

// Legacy saves listed all free items as owned. Use distinct purchase keys
// for these three, keeping the outfit IDs compatible with other clients.
const formerGifts = new Set(['dreamy', 'blank', 'stubble'])
const purchaseKey = (id) => formerGifts.has(id) ? id + 'Paid' : id

// A fitting is temporary. Only confirmed purchases and owned pieces
// enter the saved outfit. Old saves keep the items being worn.
export function createWardrobe(saved, persist, now = Date.now) {
  let hunt = readHunt(saved?.hunt)
  let nextAd = Number.isSafeInteger(saved?.nextAd) ? saved.nextAd : 0
  let balance =
    Number.isSafeInteger(saved?.balance) && saved.balance >= 0
      ? saved.balance
      : 10
  let outfit
  const owned = new Set()
  function loadPieces(data) {
    outfit = readOutfit(data?.outfit ?? data)
    const unlocked = new Set(Array.isArray(data?.owned) ? data.owned : [])
    for (const { id, slot, price } of items) {
      const wearing = outfit[slot] === id
      if (!price || unlocked.has(purchaseKey(id)) || (wearing && !formerGifts.has(id)))
        owned.add(id)
      if (wearing && !owned.has(id)) {
        outfit[slot] = slot === 'eyeStyle' ? 'classic' : null
      }
    }
  }
  loadPieces(saved)
  const listeners = new Set()
  let fitting = null,
    fittingVariant = {}
  const current = () =>
    fitting
      ? {
          ...outfit,
          [fitting.slot]: fitting.id,
          ...fittingVariant,
        }
      : outfit
  function chooseVariant(id, value) {
    const item = items.find((item) => item.id === id)
    if (!item || current()[item.slot] !== id) return
    const variant = variants[id]
    if (!variant?.options.some(([option]) => option === value)) return
    if (fitting?.id === id) {
      fittingVariant = { [variant.key]: value }
      update()
    } else {
      outfit[variant.key] = value
      update(true)
    }
  }
  function update(save = false) {
    if (save) persist({ ...outfit, balance, nextAd, hunt, owned: [...owned].map(purchaseKey) })
    const look = current()
    for (const apply of listeners) apply(look)
  }
  return {
    get hunt() {
      return hunt
    },
    winHunt() {
      if (!Number.isSafeInteger(hunt.tokens + winTokens)) return false
      hunt = { ...hunt, tokens: hunt.tokens + winTokens }
      update(true)
      return true
    },
    exchangeMeow(packId) {
      const pack = packId ? tokenPacks.find((item) => item.id === packId) : exchange
      if (!pack || balance < pack.cost || !Number.isSafeInteger(hunt.tokens + pack.tokens)) return false
      balance -= pack.cost
      hunt = { ...hunt, tokens: hunt.tokens + pack.tokens }
      update(true)
      return true
    },
    selectBat(id) {
      const bat = bats.find((item) => item.id === id)
      if (!bat || hunt.bat === id) return false
      const owned = hunt.owned.includes(id)
      if (!owned && hunt.tokens < bat.price) return false
      hunt = readHunt({
        tokens: hunt.tokens - (owned ? 0 : bat.price),
        owned: owned ? hunt.owned : [...hunt.owned, id],
        bat: id,
      })
      update(true)
      return true
    },
    get balance() {
      return balance
    },
    get waitSeconds() {
      return Math.max(0, Math.ceil((nextAd - now()) / 1000))
    },
    claimAd() {
      const time = now()
      if (time < nextAd || !Number.isSafeInteger(balance + adCoins))
        return false
      balance += adCoins
      nextAd = time + adCooldown
      update(true)
      return true
    },
    grantBonus(amount = 100) {
      if (!Number.isSafeInteger(amount) || amount <= 0) return false
      if (!Number.isSafeInteger(balance + amount)) return false
      balance += amount
      update(true)
      return true
    },
    // Other tabs can earn or spend while a fitting is open.
    restore(data) {
      if (!data || !Number.isSafeInteger(data.balance) || data.balance < 0)
        return
      if (Number.isSafeInteger(data.nextAd))
        nextAd = Math.max(nextAd, data.nextAd)
      if (data.hunt) hunt = readHunt(data.hunt)
      balance = data.balance
      loadPieces(data)
      if (fitting && owned.has(fitting.id)) fitting = null
      update()
    },
    replace(data) {
      owned.clear()
      const next = data && typeof data === 'object' ? data : {}
      balance =
        Number.isSafeInteger(next.balance) && next.balance >= 0
          ? next.balance
          : 10
      nextAd = Number.isSafeInteger(next.nextAd) && next.nextAd >= 0 ? next.nextAd : 0
      hunt = readHunt(next.hunt)
      loadPieces(next)
      fitting = null
      fittingVariant = {}
      update(true)
    },
    snapshot() {
      return {
        balance,
        hunt,
        nextAd,
        owned: [...owned].map(purchaseKey),
        outfit: { ...outfit },
      }
    },
    owns: (id) => owned.has(id),
    itemsFor(category) {
      if (category === 'backpack')
        return items.filter((item) => owned.has(item.id))
      if (category === 'face')
        return items
          .filter(({ slot }) => faceSlots.includes(slot))
          .sort((a, b) => faceSlots.indexOf(a.slot) - faceSlots.indexOf(b.slot))
      return items.filter(({ slot }) =>
        category === 'glasses'
          ? [
              'eyes',
              'neck',
              'hat',
              'ears',
              'audio',
              'bag',
              'wrap',
              'treat',
              'pet',
            ].includes(slot)
          : slot === category,
      )
    },
    get fitting() {
      return fitting
    },
    get outfit() {
      return current()
    },
    watch(apply) {
      listeners.add(apply)
      apply(current())
    },
    placePhones(onNeck) {
      chooseVariant('phones', onNeck)
    },
    chooseVariant,
    select(choice) {
      const item = items.find(({ id }) => id === choice.id)
      if (!item) return
      const { slot, id } = item
      if (!owned.has(id)) {
        fitting = fitting === item ? null : item
        fittingVariant = {}
        update()
        return
      }
      // Toggle what is visible, not the piece hidden underneath a fitting.
      const wearing = current()[slot] === id
      fitting = null
      const fallback = slot === 'eyeStyle' ? 'classic' : null
      outfit[slot] = wearing ? fallback : id
      update(true)
    },
    cancel() {
      if (!fitting) return
      fitting = null
      update()
    },
    buy() {
      if (!fitting || balance < fitting.price) return
      balance -= fitting.price
      owned.add(fitting.id)
      outfit[fitting.slot] = fitting.id
      Object.assign(outfit, fittingVariant)
      fitting = null
      update(true)
    },
    recolor(key, value) {
      if (!colors[key].includes(value)) return
      outfit[key] = value
      update(true)
    },
  }
}

const key = 'deck-outfit'
function load() {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}
const persistListeners = new Set()
export const shop = createWardrobe(load(), (data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    // Keep the outfit for this session even if storage is full.
  }
  for (const fn of persistListeners) fn(data)
})
shop.onPersist = (fn) => {
  persistListeners.add(fn)
  return () => persistListeners.delete(fn)
}
globalThis.addEventListener?.('storage', (event) => {
  if (event.key === key) shop.restore(load())
})

// Recheck the saved deadline inside the lock if two tabs finish together.
export function grantAd() {
  function claim() {
    const data = load()
    if (data) shop.restore(data)
    return shop.claimAd()
  }
  const locks = globalThis.navigator?.locks
  return locks ? locks.request(key, claim) : claim()
}
export const watchOutfit = shop.watch
