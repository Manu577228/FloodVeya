import test from 'node:test'
import assert from 'node:assert/strict'
import { readBrandStorage, writeBrandStorage, removeBrandStorage } from '../src/brandStorage.ts'

function memoryStorage(initial = []) {
  const data = new Map(initial)
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => { data.set(key, value) },
    removeItem: key => { data.delete(key) },
  }
}

test('legacy credentials migrate without creating a new workspace', () => {
  const credentials = JSON.stringify({ id: 'existing-id', owner: 'a'.repeat(64) })
  const storage = memoryStorage([['hydrogrid-demo-credentials', credentials]])
  assert.equal(readBrandStorage(storage, 'demo-credentials'), credentials)
  assert.equal(storage.getItem('floodveya-demo-credentials'), credentials)
})

test('canonical values take precedence and both deployed versions see updated preferences', () => {
  const storage = memoryStorage([['hydrogrid-no-network', 'true'], ['floodveya-no-network', 'false']])
  assert.equal(readBrandStorage(storage, 'no-network'), 'false')
  writeBrandStorage(storage, 'no-network', 'true')
  assert.equal(storage.getItem('floodveya-no-network'), 'true')
  assert.equal(storage.getItem('hydrogrid-no-network'), 'true')
})

test('sign-out removes the new and old session keys, preventing fallback to an expired session', () => {
  const storage = memoryStorage()
  writeBrandStorage(storage, 'field-access', 'old-token')
  removeBrandStorage(storage, 'field-access')
  assert.equal(readBrandStorage(storage, 'field-access'), null)
  assert.equal(storage.getItem('hydrogrid-field-access'), null)
})
