/* 만나부 리더십 안건 보드 — 최소 Service Worker
 * 버전: v13-no-store (2026-12-29)
 * 홈 화면 설치 조건(manifest + service worker + https)만 채운다.
 * 앱은 항상 네트워크에서 최신 버전을 불러온다. (캐시 저장 없음 · 구버전 HTML 금지)
 *
 * v13-no-store 조치:
 *   GitHub Pages는 HTML에 cache-control: max-age=600(10분)을 보내므로
 *   그냥 fetch(req)만 하면 브라우저 HTTP 캐시에 남은 구버전 HTML이 10분간 열린다.
 *   그래서 같은 origin의 문서/HTML 요청만 cache:'no-store'로 다시 보내
 *   브라우저 HTTP 캐시를 건너뛰고 항상 최신 HTML을 받는다.
 */
self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  // 쓰기(POST 등) 요청은 건드리지 않고 그대로 통과시킨다.
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  // 다른 origin(Google Apps Script API, Kakao SDK 등)은 간섭하지 않고 그대로 통과.
  if (url.origin !== self.location.origin) return;

  // 같은 origin의 문서/HTML 요청(첫 화면, /manabu-board/, *.html, ?code=·?me= 포함)만 캐시를 건너뛴다.
  var isDoc = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
  if (!isDoc) return; // 아이콘 · manifest.json · sw.js 등 정적 파일은 기존처럼 그대로 통과

  event.respondWith(
    fetch(req.url, { cache: 'no-store', credentials: 'same-origin' })
      .catch(function () { return fetch(req); })
  );
});
