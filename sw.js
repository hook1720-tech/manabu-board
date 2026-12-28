/* 만나부 리더십 안건 보드 — 최소 Service Worker
 * 홈 화면 설치 조건(manifest + service worker + https)만 채운다.
 * 앱은 항상 네트워크에서 최신 버전을 불러온다. (캐시 저장 없음 · 구버전 HTML 금지)
 */
self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function (event) {
  // 쓰기(POST 등) 요청은 건드리지 않고 그대로 통과시킨다.
  if (event.request.method !== 'GET') return;
  // 캐시하지 않고 항상 네트워크로 그대로 보낸다 (network-only, no stale cache).
  event.respondWith(fetch(event.request));
});
