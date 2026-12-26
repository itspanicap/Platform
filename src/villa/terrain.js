// The silhouette is shared by the deck mesh, minimap and movement constraints.
export const hull = [
  [2, -48],
  [5, -45],
  [11, -34],
  [13, -30],
  [13, -25],
  [9, -20],
  [9, -16],
  [9, -12],
  [12, -8],
  [17, -3],
  [22, 7],
  [22, 13],
  [17, 11],
  [17, 15],
  [21, 20],
  [21, 30],
  [18, 34],
  [10, 34],
  [8, 29],
  [8, 24],
  [5, 24],
  [5, 28],
]
export const outline = [
  ...hull,
  ...hull
    .slice()
    .reverse()
    .map(([x, z]) => [-x, z]),
]
export function insideHull(x, z) {
  x = Math.abs(x)
  let inside = false
  for (let i = 1; i < hull.length; i++) {
    const [a, b] = hull[i - 1],
      [c, d] = hull[i]
    if (b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b)) inside = !inside
  }
  return inside
}

// World-space bounds, in reading order. Leave streets visible through the gaps.
export const roofs = [
  [-22, -11, -46, -34, 3.2],
  [-7, 7, -48, -34, 5.4],
  [11, 22, -47, -34, 3],
  [-22, -11, -30, -16, 5],
  [-7, 7, -30, -16, 2.6],
  [11, 21, -30, -16, 4.6],
  [-22, -12, -10, 8, 2],
  [-8, 8, -10, 8, 0],
  [12, 22, -10, 8, 2.4],
  [-22, -12, 13, 32, 3.6],
  [-8, 8, 13, 34, 1.6],
  [12, 22, 13, 33, 0.2],
].map(([left, right, top, bottom, y]) => ({ left, right, top, bottom, y }))

export const bridges = []
function join(i, j, center, width = 4) {
  const a = roofs[i],
    b = roofs[j],
    horizontal = j === i + 1
  const start = horizontal ? a.right : a.bottom,
    end = horizontal ? b.left : b.top
  const run = end - start,
    rise = b.y - a.y
  bridges.push({
    horizontal,
    center,
    width,
    start,
    end,
    run,
    rise,
    y: a.y,
    count: Math.ceil(Math.abs(rise) / 0.32),
    x: horizontal ? (start + end) / 2 : center,
    z: horizontal ? center : (start + end) / 2,
  })
}
join(0, 1, -39)
join(1, 2, -38)
join(3, 4, -21)
join(4, 5, -25)
join(6, 7, -4)
join(7, 8, 2)
join(9, 10, 21)
join(10, 11, 24)
join(0, 3, -17)
join(1, 4, 3)
join(2, 5, 18)
join(3, 6, -15)
join(4, 7, 0, 5)
join(5, 8, 17)
join(6, 9, -18)
join(7, 10, -3, 5)
join(8, 11, 15)

export function rooftop(x, z) {
  return roofs.find((r) => x >= r.left && x <= r.right && z >= r.top && z <= r.bottom)
}
export function bridgeAt(x, z, margin = 0) {
  return bridges.find((b) => {
    const pos = b.horizontal ? x : z
    return (
      Math.abs((b.horizontal ? z : x) - b.center) <= b.width / 2 - margin &&
      pos >= b.start - margin &&
      pos <= b.end + margin
    )
  })
}
function roofHeight(x, z) {
  const r = rooftop(x, z)
  if (r) return r.y
  const b = bridgeAt(x, z)
  if (b) return b.y + (((b.horizontal ? x : z) - b.start) * b.rise) / b.run
  // Interpolated remote poses may clip a corner; never drop them to street level.
  let best = Infinity,
    y = 0
  for (const roof of roofs) {
    const d =
      Math.max(0, roof.left - x, x - roof.right) ** 2 +
      Math.max(0, roof.top - z, z - roof.bottom) ** 2
    if (d < best) {
      best = d
      y = roof.y
    }
  }
  return y
}
export const city = {
  elevation: roofHeight,
  ramp: bridgeAt,
  contains(x, z, margin = 0.34) {
    const r = rooftop(x, z)
    return !!(
      (r &&
        x >= r.left + margin &&
        x <= r.right - margin &&
        z >= r.top + margin &&
        z <= r.bottom - margin) ||
      bridgeAt(x, z, margin)
    )
  },
}
export const ship = {
  contains(x, z, margin = 0.42) {
    return (
      insideHull(Math.abs(x) + margin, z - margin) &&
      insideHull(Math.abs(x) + margin, z + margin) &&
      insideHull(Math.abs(x) - margin, z - margin) &&
      insideHull(Math.abs(x) - margin, z + margin)
    )
  },
}
