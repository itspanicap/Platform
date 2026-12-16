export const items = [
  { id: 'white', slot: 'shirt', name: 'Белая футболка' },
  { id: 'black', slot: 'shirt', name: 'Чёрная футболка' },
  { id: 'jeans', slot: 'pants', name: 'Чёрные джинсы' },
  { id: 'wave', slot: 'hair', name: 'Вихрь' },
  { id: 'fluffy', slot: 'hair', name: 'Облачко' },
  { id: 'shades', slot: 'eyes', name: 'Очки «Ночь»' },
  { id: 'scarf', slot: 'neck', name: 'Полосатый шарф' },
  { id: 'hat', slot: 'hat', name: 'Праздничная шапка' },
]

export const colors = {
  skin: 'fff0df ffdabf efba94 d7976c b77550 915537 673a2a 42261f ffbe09 ff9364 f689a2 d19bff 8f9cff 72d5ff 65dbba b3e575'.split(
    ' ',
  ),
  hairColor:
    '26232b 48332f 714533 a46742 c28755 e6b977 f5dfa8 f5f2e9 e44447 f97834 ff80ba a865ec 5967ef 39b8ff 1cc5a9 74bf48'.split(
      ' ',
    ),
}

export function readOutfit(saved) {
  const outfit = {
    skin: 'ffbe09',
    hairColor: '714533',
    hat: 'hat',
    glossy: saved?.glossy === true,
  }
  for (const [key, palette] of Object.entries(colors))
    if (palette.includes(saved?.[key])) outfit[key] = saved[key]
  for (const { slot, id } of items)
    if (saved?.[slot] === id || saved?.[slot] === null)
      outfit[slot] = saved[slot]
  return outfit
}

const key = 'deck-outfit'
let saved
try {
  saved = JSON.parse(globalThis.localStorage?.getItem(key))
} catch {
  // Invalid data or storage disabled.
}
export const outfit = readOutfit(saved)
const listeners = new Set()

export function watchOutfit(apply) {
  listeners.add(apply)
  apply(outfit)
}

export function changeOutfit(changes) {
  Object.assign(outfit, changes)
  for (const apply of listeners) apply(outfit)
  try {
    localStorage.setItem(key, JSON.stringify(outfit))
  } catch {
    // Keep the outfit for this session even if storage is full.
  }
}
