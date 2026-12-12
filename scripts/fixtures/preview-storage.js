window.previewStorage = {
  write(value) { localStorage.setItem ('draft', value); },
  read() { return localStorage.getItem ('draft'); },
  writeSnap(value) { window.localStorage.pk_snapzc = value; },
  readSnap() { return window.localStorage.pk_snapzc; },
  async fillCaches(value) {
    for (const name of ['draft-current', 'draft-old']) {
      const cache = await caches.open(name);
      await cache.put('/draft.txt', new Response(value));
    }
  },
  async readCache() {
    const cache = await caches.open('draft-current');
    const response = await cache.match('/draft.txt');
    return response ? response.text() : null;
  },
  async cleanOldCaches() {
    for (const key of await caches.keys()) {
      if (key !== 'draft-current') await caches.delete(key);
    }
  },
  hasOldCache() { return caches.has('draft-old'); },
  openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open ('drafts', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('notes');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  },
  async writeDatabase(value) {
    const database = await this.openDatabase();
    await new Promise((resolve, reject) => {
      const transaction = database.transaction('notes', 'readwrite');
      transaction.objectStore('notes').put(value, 'draft');
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
    });
    database.close();
  },
  async readDatabase() {
    const database = await this.openDatabase();
    const value = await new Promise((resolve, reject) => {
      const request = database.transaction('notes').objectStore('notes').get('draft');
      request.onsuccess = () => resolve(request.result ?? null);
      request.onerror = () => reject(request.error);
    });
    database.close();
    return value;
  }
};
window.addEventListener('storage', event => {
  if (event.key === 'draft') document.body.dataset.received = event.newValue;
});
