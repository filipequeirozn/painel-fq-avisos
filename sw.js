// Mostra o aviso que chega do computador e, no toque, abre o endereço que veio dentro dele (cifrado). Só abre endereços do claude.ai.
"use strict";
const vale = (u) => { try { const x = new URL(u); return x.protocol === "https:" && x.hostname === "claude.ai" ? x.href : ""; } catch { return ""; } };
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => e.waitUntil((async () => {
  let d = {}; try { d = e.data.json(); } catch {}
  const u = vale(d.u), titulo = String(d.t || "Painel FQ").slice(0, 80), corpo = String(d.x || "Há novidade no Painel.").slice(0, 300);
  if (u) { try { await (await caches.open("fq-avisos")).put("painel", new Response(u)); for (const j of await self.clients.matchAll({ type: "window" })) j.postMessage("aviso"); } catch {} }
  try { const s = await self.registration.pushManager.getSubscription(); if (s) await (await caches.open("fq-avisos")).put("ligado", new Response(s.endpoint)); for (const j of await self.clients.matchAll({ type: "window" })) j.postMessage("aviso"); } catch {}
  await self.registration.showNotification(titulo, { body: corpo, tag: String(d.k || "fq"), renotify: true, icon: "icone-192.png?v=2", badge: "selo-96.png", lang: "pt-BR", data: { u } });
})()));
self.addEventListener("notificationclick", (e) => { e.notification.close(); e.waitUntil(self.clients.openWindow(vale(e.notification.data?.u) || "./")); });
