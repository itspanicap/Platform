export const items = [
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
  { id: 'hat', slot: 'hat', name: 'Праздничная шапка', price: 0 },
  { id: 'tieBlack', slot: 'neck', name: 'Чёрный галстук', price: 35 },
  { id: 'tieWhite', slot: 'neck', name: 'Белый галстук', price: 35 },
  { id: 'tieRed', slot: 'neck', name: 'Красный галстук', price: 35 },
  { id: 'scarf', slot: 'neck', name: 'Полосатый шарф', price: 65 },
]

export const colors = {
  skin: 'ffffff fff0df ffdabf efba94 d7976c b77550 915537 673a2a 42261f 17161d ffbe09 ff9364 f689a2 d19bff 8f9cff 72d5ff 65dbba b3e575'.split(
    ' ',
  ),
  hairColor:
    '26232b 48332f 714533 a46742 c28755 e6b977 f5dfa8 f5f2e9 ffffff 101016 e44447 f97834 ff80ba a865ec 5967ef 39b8ff 1cc5a9 74bf48'.split(
      ' ',
    ),
}

export function readOutfit(saved) {
  const outfit = {
    skin: 'ffbe09',
    hairColor: '714533',
    hat: 'hat',
  }
  for (const [key, palette] of Object.entries(colors))
    if (palette.includes(saved?.[key])) outfit[key] = saved[key]
  for (const { slot, id } of items)
    if (saved?.[slot] === id || saved?.[slot] === null)
      outfit[slot] = saved[slot]
  return outfit
}

// A fitting is temporary. Only confirmed purchases and owned pieces
// enter the saved outfit. Old saves keep the items being worn.
export function createWardrobe(saved, persist) {
  let balance =
    Number.isSafeInteger(saved?.balance) && saved.balance >= 0
      ? saved.balance
      : 1000
  const outfit = readOutfit(saved)
  const owned = new Set()
  for (const { id, slot, price } of items)
    if (
      !price ||
      outfit[slot] === id ||
      (Array.isArray(saved?.owned) && saved.owned.includes(id))
    )
      owned.add(id)
  const listeners = new Set()
  let fitting = null
  const current = () =>
    fitting ? { ...outfit, [fitting.slot]: fitting.id } : outfit
  function update(save = false) {
    if (save) persist({ ...outfit, balance, owned: [...owned] })
    const look = current()
    for (const apply of listeners) apply(look)
  }
  return {
    // Test mode: prices are shown, but unlocking never debits the balance.
    get balance() {
      return balance
    },
    credit(amount) {
      if (
        !Number.isSafeInteger(amount) ||
        amount <= 0 ||
        !Number.isSafeInteger(balance + amount)
      )
        return
      balance += amount
      update(true)
    },
    owns: (id) => owned.has(id),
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
    select(item) {
      const { slot, id } = item
      if (!owned.has(id)) {
        fitting = fitting === item ? null : item
        update()
        return
      }
      fitting = null
      outfit[slot] = outfit[slot] === id ? null : id
      update(true)
    },
    cancel() {
      if (!fitting) return
      fitting = null
      update()
    },
    buy() {
      if (!fitting) return
      owned.add(fitting.id)
      outfit[fitting.slot] = fitting.id
      fitting = null
      update(true)
    },
    recolor(key, value) {
      if (!colors[key].includes(value)) return
      outfit[key] = value
      if (key === 'hairColor' && !current().hair) outfit.hair = 'wave'
      update(true)
    },
  }
}

const key = 'deck-outfit'
let saved
try {
  saved = JSON.parse(globalThis.localStorage?.getItem(key))
} catch {
  // Invalid data or storage disabled.
}
export const shop = createWardrobe(saved, (data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    // Keep the outfit for this session even if storage is full.
  }
})
export const watchOutfit = shop.watch
