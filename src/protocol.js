export const WORLD_ID = 'lake-1'
export const TICK_HZ = 20
export const ROOM_CAPACITY = 20
export const MSG_POSE = 2
export const MSG_PEERS_POSE = 3
export const MSG_KW_SNAPSHOT = 4
export const MSG_KW_DIFF = 5
export const POSE_BYTES = 13

const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)))
const clampInt16 = (v) => Math.max(-32768, Math.min(32767, Math.round(v)))

export function encodePose(x, y, z, yaw, speed, swim, flight) {
  const bytes = new Uint8Array(POSE_BYTES + 1)
  const view = new DataView(bytes.buffer)
  bytes[0] = MSG_POSE
  writePose(bytes, view, 1, x, y, z, yaw, speed, swim, flight)
  return bytes
}

export function writePose(bytes, view, offset, x, y, z, yaw, speed, swim, flight) {
  view.setInt16(offset, clampInt16(x * 100), true)
  view.setInt16(offset + 2, clampInt16(y * 100), true)
  view.setInt16(offset + 4, clampInt16(z * 100), true)
  view.setInt16(
    offset + 6,
    clampInt16(Math.atan2(Math.sin(yaw), Math.cos(yaw)) * 10000),
    true,
  )
  bytes[offset + 8] = clampByte(speed * 255)
  bytes[offset + 9] = clampByte(swim * 255)
  bytes[offset + 10] = clampByte((flight?.height ?? 0) * 100)
  bytes[offset + 11] = clampByte(128 + (flight?.velocity ?? 0) * 16)
  bytes[offset + 12] = clampByte((flight?.compression ?? 0) * 255)
}

export function decodePose(bytes, view, offset) {
  return {
    x: view.getInt16(offset, true) / 100,
    y: view.getInt16(offset + 2, true) / 100,
    z: view.getInt16(offset + 4, true) / 100,
    yaw: view.getInt16(offset + 6, true) / 10000,
    speed: bytes[offset + 8] / 255,
    swim: bytes[offset + 9] / 255,
    height: bytes[offset + 10] / 100,
    velocity: (bytes[offset + 11] - 128) / 16,
    compression: bytes[offset + 12] / 255,
  }
}

export function encodePeersPose(entries) {
  const count = Math.min(255, entries.length)
  const bytes = new Uint8Array(2 + count * (2 + POSE_BYTES))
  const view = new DataView(bytes.buffer)
  bytes[0] = MSG_PEERS_POSE
  bytes[1] = count
  let offset = 2
  for (let i = 0; i < count; i++) {
    const { id, raw } = entries[i]
    view.setUint16(offset, id & 0xffff, true)
    bytes.set(raw, offset + 2)
    offset += 2 + POSE_BYTES
  }
  return bytes
}

export function decodePeersPose(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer)
  if (bytes.byteLength < 2 || bytes[0] !== MSG_PEERS_POSE) return []
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const count = bytes[1]
  const out = []
  let offset = 2
  for (let i = 0; i < count && offset + 2 + POSE_BYTES <= bytes.byteLength; i++) {
    const id = view.getUint16(offset, true)
    const state = decodePose(bytes, view, offset + 2)
    out.push({ id, state })
    offset += 2 + POSE_BYTES
  }
  return out
}

export function encodeKwSnapshot(owners, gridSize) {
  // RLE encode Uint16Array/Array of owners -> [type=4, gridSize, ... (count uint16, owner uint16)]
  const runs = []
  let i = 0
  const n = owners.length
  while (i < n) {
    const val = owners[i]
    let run = 1
    while (i + run < n && owners[i + run] === val && run < 65535) run++
    runs.push(run, val)
    i += run
  }
  const bytes = new Uint8Array(2 + runs.length * 2)
  const view = new DataView(bytes.buffer)
  bytes[0] = MSG_KW_SNAPSHOT
  bytes[1] = gridSize & 0xff
  let offset = 2
  for (let k = 0; k < runs.length; k++) {
    view.setUint16(offset, runs[k], true)
    offset += 2
  }
  return bytes
}

export function decodeKwSnapshot(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer)
  if (bytes.byteLength < 2 || bytes[0] !== MSG_KW_SNAPSHOT) return null
  const gridSize = bytes[1]
  const total = gridSize * gridSize
  const owners = new Uint16Array(total)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let offset = 2
  let idx = 0
  while (offset + 4 <= bytes.byteLength && idx < total) {
    const count = view.getUint16(offset, true)
    const val = view.getUint16(offset + 2, true)
    offset += 4
    const end = Math.min(total, idx + count)
    owners.fill(val, idx, end)
    idx = end
  }
  return { gridSize, owners }
}

export function encodeKwDiff(cells, flags = 0, ox = 0, oz = 0) {
  // [type=5, flags, ox, oz, count(uint16), ... (gx uint8, gz uint8, ownerId uint16)]
  const count = Math.min(65535, cells.length)
  const bytes = new Uint8Array(6 + count * 4)
  const view = new DataView(bytes.buffer)
  bytes[0] = MSG_KW_DIFF
  bytes[1] = flags & 0xff
  bytes[2] = ox & 0xff
  bytes[3] = oz & 0xff
  view.setUint16(4, count, true)
  let offset = 6
  for (let i = 0; i < count; i++) {
    const [gx, gz, ownerId] = cells[i]
    bytes[offset] = gx & 0xff
    bytes[offset + 1] = gz & 0xff
    view.setUint16(offset + 2, ownerId & 0xffff, true)
    offset += 4
  }
  return bytes
}

export function decodeKwDiff(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer)
  if (bytes.byteLength < 6 || bytes[0] !== MSG_KW_DIFF) return null
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const flags = bytes[1]
  const ox = bytes[2]
  const oz = bytes[3]
  const count = view.getUint16(4, true)
  const cells = []
  let offset = 6
  for (let i = 0; i < count && offset + 4 <= bytes.byteLength; i++) {
    const gx = bytes[offset]
    const gz = bytes[offset + 1]
    const ownerId = view.getUint16(offset + 2, true)
    cells.push([gx, gz, ownerId])
    offset += 4
  }
  return {
    wave: (flags & 1) !== 0,
    isTrail: (flags & 2) !== 0,
    ox,
    oz,
    cells,
  }
}
