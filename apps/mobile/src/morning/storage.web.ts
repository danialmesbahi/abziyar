// IndexedDB serializes competing read/write transactions across browser tabs.
function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('abziyar-morning', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('entries');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function read<T>(key: string): Promise<T | null> {
  const db = await open();
  try {
    return await new Promise<T | null>((resolve, reject) => {
      const req = db.transaction('entries').objectStore('entries').get(key);
      req.onsuccess = () => resolve(req.result?.value ?? null);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}
export async function write(key: string, value: unknown, expected?: number): Promise<void> {
  const db = await open();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('entries', 'readwrite');
      const store = tx.objectStore('entries');
      const req = store.get(key);
      req.onsuccess = () => {
        const revision = req.result?.revision ?? 0;
        if (expected !== undefined && expected !== revision) {
          tx.abort();
          return;
        }
        store.put({ value, revision: revision + 1 }, key);
      };
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error('draft_changed'));
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function keys(prefix: string): Promise<string[]> {
  const db = await open();
  try {
    return await new Promise<string[]>((resolve, reject) => {
      const r = db
        .transaction('entries')
        .objectStore('entries')
        .getAllKeys(IDBKeyRange.bound(prefix, prefix + '\uffff'));
      r.onsuccess = () => resolve(r.result.map(String).reverse());
      r.onerror = () => reject(r.error);
    });
  } finally {
    db.close();
  }
}
