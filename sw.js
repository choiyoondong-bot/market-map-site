// 홈 화면 앱: 언제나 새 파일을 먼저 받고(화면 · 자료 모두), 인터넷이 끊겼을 때만 저장해 둔 마지막 것을 보여 준다.
// 저장할 때는 주소 뒤 ?t=… 를 떼고 파일마다 하나만 둔다 (예전 판은 같은 파일의 옛 사본이 남아 그것을 먼저 열었음).
// 신문 읽기의 날짜 파일(data/n/)은 언제나 인터넷에서만 받는다.
const CACHE = "market-map-v2";
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.includes("/data/n/")) return;      // 신문 날짜 파일은 저장하지 않는다 (날마다 하나씩 휴대폰에 쌓이지 않게)
  const key = url.origin + url.pathname;
  event.respondWith(fetch(request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(key, copy)); }
    return response;
  }).catch(() => caches.match(key).then(hit => hit || caches.match(url.origin + url.pathname.replace(/[^/]*$/, "")))));
});
