const COPIE = "atlante-1-it-copia-", QUESTA = COPIE + "e399a22f402d", FIGURE = "atlante-1-it-figure", FINE = "<!--fine e399a22f402d-->";
const RADICE = new URL("./", self.location.href).href, ELENCO = ["pose/f18b508c.webp","pose/6ed118c6.webp","pose/f20ff78a.webp","pose/e5073af8.webp","pose/fe999256.webp","pose/270b7511.webp","pose/c89ed595.webp","pose/f4deb040.webp","pose/a84c1451.webp","pose/ab1f305f.webp","pose/19024781.webp","pose/3a21c252.webp","pose/f54a650d.webp","pose/03c5337e.webp","pose/690749cf.webp","pose/b770b3c3.webp","pose/b34a1f1d.webp","pose/177a1a8c.webp"].map(x => RADICE + x);
self.addEventListener("install", e => e.waitUntil((async () => {
const r = await fetch(RADICE, { cache: "reload" }); if (!r.ok || r.redirected) throw Error("risposta"); const testo = await r.text(); if (!testo.trimEnd().endsWith(FINE)) throw Error("incompleta");
await (await caches.open(QUESTA)).put(RADICE, new Response(testo, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
for (const k of await caches.keys()) if (k.startsWith(COPIE) && k !== QUESTA) await caches.delete(k);
const c = await caches.open(FIGURE); for (const r of await c.keys()) if (!ELENCO.includes(r.url)) await c.delete(r);
})()));
const figure = async () => { const c = await caches.open(FIGURE); for (const x of ELENCO) try { if (!(await c.match(x))) { const r = await fetch(x); if (r.ok) await c.put(x, r); } } catch {  } };
self.addEventListener("message", e => { if (e.data === "figure") e.waitUntil(figure()); });
const pagina = async r => {
let x = await (await caches.open(QUESTA)).match(RADICE); if (x) return x;
for (const k of await caches.keys()) if (k.startsWith(COPIE)) { x = await (await caches.open(k)).match(RADICE); if (x) return x; }
return fetch(r);
};
self.addEventListener("fetch", e => {
const u = e.request.url.split(/[?#]/)[0]; if (e.request.method !== "GET") return;
if (e.request.mode === "navigate" && u === RADICE) return e.respondWith(pagina(e.request));
if (ELENCO.includes(u)) e.respondWith((async () => (await (await caches.open(FIGURE)).match(u)) || fetch(e.request))());
});
