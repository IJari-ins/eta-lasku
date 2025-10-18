const CACHE_NAME = 'eta-laskuri-cache-v1';
const URLS_TO_CACHE = [
    '/',
    'venee-ETA.html',
    'style.css',
    'script.js',
    'manifest.json',
    'icons/icon-192x192.png',
    'icons/icon-512x512.png'
];

// Asennusvaihe: tallennetaan tiedostot välimuistiin
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                return cache.addAll(URLS_TO_CACHE);
            })
    );
});

// Fetch-vaihe: haetaan tiedostot ensisijaisesti välimuistista
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => response || fetch(event.request))
    );
});