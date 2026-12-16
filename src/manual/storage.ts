import { openDatabase } from '../storage'

const storeName = 'manual'
const fileKey = 'active-pdf'

export async function readManual(): Promise<Blob | null | undefined> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly')
    const read = tx.objectStore(storeName).get(fileKey)
    tx.oncomplete = () => {
      const bytes: unknown = read.result
      if (bytes instanceof ArrayBuffer) resolve(new Blob([bytes], { type: 'application/pdf' }))
      else if (bytes === null || bytes === undefined) resolve(bytes)
      else reject(new Error('Unreadable saved PDF'))
    }
    tx.onabort = () => reject(tx.error)
  })
}

// A failed replacement rolls back the entire transaction and preserves the old file.
async function updateManual(bytes?: ArrayBuffer): Promise<void> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite')
    const store = tx.objectStore(storeName)
    // Null removes the PDF and remembers that automatic download was turned off.
    store.put(bytes ?? null, fileKey)
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error)
  })
}

export async function saveManual(file: Blob) {
  // Persist owned bytes rather than a file picker handle, including in mobile WebKit.
  return updateManual(await file.arrayBuffer())
}

export function removeManual() {
  return updateManual()
}
