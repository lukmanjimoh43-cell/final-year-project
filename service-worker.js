// ============================================
// EDUADAPT NG - SERVICE WORKER
// Offline-first Progressive Web App
// ============================================

const CACHE_NAME = 'eduadapt-ng-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/style.css',
    '/app.js',
    '/calculator.js',
    '/manifest.json',
    'https://cdn.jsdelivr.net/npm/chart.js'
];

// Install Service Worker
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
            .then(() => self.skipWaiting())
    );
});

// Activate Service Worker
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch Strategy: Cache First, then Network
self.addEventListener('fetch', event => {
    // Skip non-GET requests
    if (event.request.method !== 'GET') return;

    // For HTML requests: Network first, then cache
    if (event.request.headers.get('accept').includes('text/html')) {
        event.respondWith(
            fetch(event.request)
                .then(response => {
                    // Cache the new version
                    const responseClone = response.clone();
                    caches.open(CACHE_NAME)
                        .then(cache => cache.put(event.request, responseClone));
                    return response;
                })
                .catch(() => {
                    // If network fails, try cache
                    return caches.match(event.request)
                        .then(cachedResponse => {
                            return cachedResponse || caches.match('/index.html');
                        });
                })
        );
        return;
    }

    // For other requests: Cache first, then network
    event.respondWith(
        caches.match(event.request)
            .then(cachedResponse => {
                if (cachedResponse) {
                    return cachedResponse;
                }
                return fetch(event.request)
                    .then(response => {
                        // Don't cache if not a valid response
                        if (!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }
                        // Cache the new response
                        const responseToCache = response.clone();
                        caches.open(CACHE_NAME)
                            .then(cache => cache.put(event.request, responseToCache));
                        return response;
                    })
                    .catch(() => {
                        // Return offline fallback for images
                        if (event.request.destination === 'image') {
                            return new Response(
                                '<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#f0f0f0"/><text x="50%" y="50%" font-family="Arial" font-size="16" text-anchor="middle" fill="#666">Image not available offline</text></svg>',
                                { headers: { 'Content-Type': 'image/svg+xml' } }
                            );
                        }
                    });
            })
    );
});

// Background Sync for progress data
self.addEventListener('sync', event => {
    if (event.tag === 'sync-progress') {
        event.waitUntil(syncProgressData());
    }
});

async function syncProgressData() {
    try {
        // Get unsynced data from IndexedDB
        const unsyncedData = await getUnsyncedData();
        
        if (unsyncedData.length > 0) {
            // Send to server (in a real implementation)
            console.log('Syncing progress data:', unsyncedData);
            
            // Clear unsynced data after successful sync
            await clearUnsyncedData();
        }
    } catch (error) {
        console.error('Sync failed:', error);
    }
}

// Helper functions for IndexedDB
function getUnsyncedData() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('EduAdaptDB', 1);
        
        request.onerror = () => reject(request.error);
        request.onsuccess = (event) => {
            const db = event.target.result;
            const transaction = db.transaction(['progress'], 'readonly');
            const store = transaction.objectStore('progress');
            const getAllRequest = store.getAll();
            
            getAllRequest.onsuccess = () => resolve(getAllRequest.result);
            getAllRequest.onerror = () => reject(getAllRequest.error);
        };
    });
}

function clearUnsyncedData() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('EduAdaptDB', 1);
        
        request.onerror = () => reject(request.error);
        request.onsuccess = (event) => {
            const db = event.target.result;
            const transaction = db.transaction(['progress'], 'readwrite');
            const store = transaction.objectStore('progress');
            const clearRequest = store.clear();
            
            clearRequest.onsuccess = () => resolve();
            clearRequest.onerror = () => reject(clearRequest.error);
        };
    });
}