export async function readLegacy(user: string, farm: string, day: string): Promise<unknown> {
  const names = await indexedDB.databases?.();
  if (!names || names.some((item) => item.name === 'abziyar-pilot-drafts')) {
    const value = await new Promise<unknown>((resolve, reject) => {
      const open = indexedDB.open('abziyar-pilot-drafts');
      open.onupgradeneeded = () => open.transaction!.abort(); // no previous installation
      open.onerror = () => (open.error?.name === 'AbortError' ? resolve(null) : reject(open.error));
      open.onsuccess = () => {
        const db = open.result;
        if (!db.objectStoreNames.contains('drafts')) {
          db.close();
          resolve(null);
          return;
        }
        const tx = db.transaction('drafts');
        const get = tx.objectStore('drafts').get([user, farm, day, 'morning']);
        tx.oncomplete = () => {
          db.close();
          resolve(get.result ?? null);
        };
        tx.onabort = () => {
          db.close();
          reject(tx.error);
        };
      };
    });
    if (value) return value;
  }
  try {
    const root = await navigator.storage.getDirectory();
    await root.getDirectoryHandle('expo-sqlite');
  } catch (e) {
    if (
      e instanceof TypeError ||
      (e instanceof DOMException &&
        ['NotFoundError', 'NotAllowedError', 'SecurityError', 'UnknownError'].includes(e.name))
    )
      return null;
    throw e;
  }
  const { readSqliteDraft } = await import('./legacy-sqlite');
  return readSqliteDraft(user, farm, day);
}
