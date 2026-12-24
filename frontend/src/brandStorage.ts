// Keep pre-rebrand sessions and local settings available during rolling upgrades.
type KeyStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const keyFor = (name: string) => 'floodveya-' + name
const legacyKeyFor = (name: string) => 'hydrogrid-' + name

export function readBrandStorage(storage: KeyStorage, name: string): string | null {
  const current = storage.getItem(keyFor(name))
  if (current !== null) return current
  const previous = storage.getItem(legacyKeyFor(name))
  if (previous !== null) {
    try { storage.setItem(keyFor(name), previous) } catch { /* The older value is still readable. */ }
  }
  return previous
}

export function writeBrandStorage(storage: KeyStorage, name: string, value: string): void {
  storage.setItem(keyFor(name), value)
  // Preserve compatibility with an older tab or a deployment rollback.
  try { storage.setItem(legacyKeyFor(name), value) } catch { /* Canonical storage succeeded. */ }
}

export function removeBrandStorage(storage: KeyStorage, name: string): void {
  // Clear the fallback too: otherwise a signed-out session could reappear.
  storage.removeItem(legacyKeyFor(name))
  storage.removeItem(keyFor(name))
}
