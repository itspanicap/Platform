// The room picks one starting offset. Even after a host handover the next
// map follows the previous server draw, independent of client clocks.
export const mapOrder = ['villa', 'orbit', 'roofs']
export function nextMap(previous, randomIndex) {
  return previous
    ? mapOrder[(mapOrder.indexOf(previous) + 1) % mapOrder.length]
    : mapOrder[randomIndex(mapOrder.length)]
}
export const MAP_DRAW = 3
export const DRAW = MAP_DRAW + 4.5
export const HIDE = 10
