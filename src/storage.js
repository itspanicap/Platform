// Some embedded WebViews block third-party storage, even the property getter.
// Keep the current tab usable without claiming persistence across launches.
function storage(name) {
  try {
    const store = globalThis[name]
    if (store) {
      store.getItem('deck-lang')
      return store
    }
  } catch {
    // Storage denied by the host.
  }
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  }
}

export const local = storage('localStorage')
export const session = storage('sessionStorage')
