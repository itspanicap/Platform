// Shared by the account service and the game. Only cosmetic choices go to peers.
export const bats = [
  { id: 'classic', name: 'Классика', price: 0 },
  { id: 'frost', name: 'Ледник', price: 50 },
  { id: 'cactus', name: 'Кактус', price: 75 },
  { id: 'honey', name: 'Мёд', price: 100 },
  { id: 'candy', name: 'Карамель', price: 125 },
  { id: 'neon', name: 'Неон', price: 150 },
  { id: 'rocket', name: 'Ракета', price: 200 },
  { id: 'nova', name: 'Сверхновая', price: 250 },
]
export const winTokens = 25
export const adTokens = 20
export const exchange = { cost: 30, tokens: 110 }
export const tokenPacks = [
  { id: 'pile', name: 'Горсть жетонов', cost: 15, tokens: 50 },
  { id: 'stack', name: 'Кучка жетонов', cost: 30, tokens: 110 },
  { id: 'chest', name: 'Ящик жетонов', cost: 65, tokens: 275, bonus: '+25%' },
]

export function readHunt(data) {
  const owned = bats
    .filter(({ id, price }) => !price || (Array.isArray(data?.owned) && data.owned.includes(id)))
    .map(({ id }) => id)
  return {
    tokens: Number.isSafeInteger(data?.tokens) && data.tokens >= 0 ? data.tokens : 0,
    owned,
    bat: owned.includes(data?.bat) ? data.bat : 'classic',
  }
}
