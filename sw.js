/* 간호조무사 실전 모의고사 — 오프라인 지원 서비스 워커 (network-first) */
const CACHE = "ganjo-exam-v1";
const CORE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./data.js",
  "./memo-data.js",
  "./mock1.js",
  "./mock2.js",
  "./mock3.js",
  "./mock4.js",
  "./mock5.js",
  "./mock6.js",
  "./mock7.js",
  "./mock8.js",
  "./mock9.js",
  "./mock10.js",
  "./mock11.js",
  "./mock12.js",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => {
          if (hit) return hit;
          if (req.mode === "navigate") return caches.match("./index.html");
          return new Response("", { status: 504, statusText: "Offline" });
        })
      )
  );
});
