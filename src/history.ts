// New stores and data migrations belong in the version-change transaction.
const databaseName = 'r2-companion'
const storeName = 'preferences'
const historyKey = 'recent-questions'
const limit = 5
let connection: Promise<IDBDatabase> | undefined

function openDatabase() {
  if (!connection) {
    connection = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1)
      request.onupgradeneeded = () => request.result.createObjectStore(storeName)
      request.onsuccess = () => {
        const db = request.result
        db.onversionchange = () => {
          db.close()
          connection = undefined
        }
        resolve(db)
      }
      request.onerror = () => reject(request.error)
    }).catch(error => {
      connection = undefined
      throw error
    })
  }
  return connection
}

export function withRecent(questions: string[], query: string) {
  return [query, ...questions.filter(item => item.toLowerCase() !== query.toLowerCase())].slice(0, limit)
}

// A single read/write transaction preserves concurrent additions from other tabs.
export async function historyTransaction(change?: (current: string[]) => string[]): Promise<string[]> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, change ? 'readwrite' : 'readonly')
    const store = transaction.objectStore(storeName)
    const read = store.get(historyKey)
    let result: string[] = []
    read.onsuccess = () => {
      const saved: unknown = read.result
      if (Array.isArray(saved)) result = saved.filter(item => typeof item === 'string').slice(0, limit)
      if (change) {
        result = change(result)
        if (result.length) store.put(result, historyKey)
        else store.delete(historyKey)
      }
    }
    transaction.oncomplete = () => resolve(result)
    transaction.onabort = () => reject(transaction.error)
  })
}
