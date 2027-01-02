// Aplicativo de avisos do Painel FQ. Só recebe avisos: não tem casos, clientes nem processos, e não envia nada a servidor nenhum.
"use strict";
const CHAVE = "BFWPjDFJ-qy0aI-6qbqJH3GGcO-acgq4NcVWjJNwB12HTaOI6zvAJvGBGmDuCaD0jV9ZRKeWrMg0qA9nBT17nlc";
const c = document.getElementById("c"), t = document.getElementById("t"), ua = navigator.userAgent;
const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), nome = /iPad/.test(ua) || (ios && !/iPhone|iPod/.test(ua)) ? "iPad" : ios ? "iPhone" : /Android/.test(ua) ? "Android" : "Computador";
const instalado = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
let convite = null, erro = "", ocupado = false;
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (x) => x.charCodeAt(0));
const codigo = (s) => "FQ1." + btoa(JSON.stringify({ e: s.endpoint, p: b64(s.getKey("p256dh")), a: b64(s.getKey("auth")), n: nome, k: CHAVE.slice(0, 12) })).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function el(tag, texto, x = {}) { const e = document.createElement(tag); if (texto) e.textContent = texto; for (const k in x) k === "onclick" ? (e.onclick = x[k]) : e.setAttribute(k, x[k]); return e; }
const lista = (l) => { const o = el("ol"); l.forEach((x) => o.append(el("li", x))); return o; };
function tela(titulo, ...partes) { t.textContent = titulo; c.replaceChildren(...(erro ? [el("p", erro, { class: "er", role: "alert" })] : []), ...partes.filter(Boolean)); }
const botao = (texto, f, cls = "") => { const b = el("button", texto, { type: "button", class: cls, onclick: f }); b.disabled = ocupado; return b; };
async function painel() { try { const r = await (await caches.open("fq-avisos")).match("painel"); const u = r ? await r.text() : ""; return u.startsWith("https://claude.ai/") ? u : ""; } catch { return ""; } }
// O aviso que chega prova que este aparelho está ligado ao Painel: o sw.js guarda o endereço dele. Sem essa prova, a tela de ligar aparece em vez de pular para o Painel.
const inscricao = async () => { try { return await (await navigator.serviceWorker.ready).pushManager.getSubscription(); } catch { return null; } };
async function ligado(s) { try { const r = s && await (await caches.open("fq-avisos")).match("ligado"); return !!r && await r.text() === s.endpoint; } catch { return false; } }
const vai = (u, mais = "") => { location.href = new URL(u).origin + new URL(u).pathname + mais; };
const soAbre = (u) => u ? botao("Abrir o Painel sem ligar os avisos", () => vai(u), "lk") : null;
const instalar = () => convite && !instalado() ? botao("Instalar no celular", async () => { const x = convite; convite = null; await x.prompt(); mostra(); }) : null;

// Tocar no ícone leva direto ao Painel. Ao fechar o Painel, esta tela aparece com os avisos. Só vale quando o aplicativo acabou de ser aberto: voltar ou recarregar não reabre.
async function direto() {
  if (!instalado() || performance.getEntriesByType("navigation")[0]?.type !== "navigate" || new URLSearchParams(location.search).has("avisos")) return false;
  const u = await painel(); if (!u || !("PushManager" in window) || !await Promise.race([inscricao().then(ligado), new Promise((r) => setTimeout(r, 4000, false))])) return false;
  tela("Abrindo o Painel…");
  if (document.readyState !== "complete") await new Promise((r) => addEventListener("load", r, { once: true })); // antes disso o navegador troca a página em vez de empilhar, e o Voltar não traria a esta tela
  setTimeout(() => vai(u), 50); setTimeout(mostra, 5000);
  return true;
}
async function mostra() {
  if (ios && !instalado()) return tela("Instale o aplicativo no " + nome, el("p", "No " + nome + ", os avisos só funcionam pelo ícone na Tela de Início."), lista(["Abra esta página no Safari.", "Toque no botão Compartilhar (o quadrado com a seta para cima).", "Escolha “Adicionar à Tela de Início”.", "Abra o Painel FQ pelo ícone novo e volte a este passo."]), el("p", "Precisa do iOS 16.4 ou mais novo.", { class: "su" }));
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return tela("Este navegador não recebe avisos", el("p", ios ? "Atualize o " + nome + " para o iOS 16.4 ou mais novo." : "Abra esta página no Chrome ou no Edge."));
  const u = await painel();
  if (Notification.permission === "denied") return tela("Os avisos estão bloqueados", el("p", /Android/.test(ua) && instalado() ? "Na tela inicial do celular, segure o ícone Painel FQ, toque em Informações (o “i”) e em Notificações, e ative. Depois volte aqui." : ios ? "Em Ajustes, Notificações, Painel FQ, ligue “Permitir Notificações”. Depois volte aqui." : "Toque no cadeado ao lado do endereço, abra Permissões e libere as notificações. Depois volte aqui."), botao("Já liberei", () => location.reload(), "ch"), soAbre(u));
  const s = await inscricao();
  if (!s) return tela("Avisos do Painel FQ", el("p", "Este celular avisa quando um trabalho do Painel espera a sua decisão, fica pronto ou para no meio."), botao("Ativar avisos", ativa, "ch"), instalar(), soAbre(u), el("p", "O aviso diz a ferramenta e o que falta. Nunca o nome do cliente nem o do processo.", { class: "su" }));
  const cod = codigo(s), esta = await ligado(s), campo = el("textarea", "", { id: "cod", readonly: "", "aria-label": "Código deste aparelho" }); campo.value = cod;
  const abre = u ? el("a", "Abrir o Painel", { class: "bt ch", href: u, target: "_blank", rel: "noopener" }) : null;
  const copia = botao("Copiar código", async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(cod); b.textContent = "Código copiado"; } catch { if (!campo.isConnected) b.before(campo); campo.focus(); campo.select(); b.textContent = "Copie o código acima"; } }, u ? "" : "ch");
  if (u && !esta) return tela("Falta um toque para ligar", el("p", "O Painel abre com o pedido pronto. Lá, toque em “Ligar este aparelho”. Um aviso de teste chega em seguida."), botao("Ligar ao Painel", () => vai(u, "#ligar-" + cod), "ch"), copia, instalar(), soAbre(u), botao("Desativar avisos", desativa, "lk"));
  if (u) return tela("Avisos ligados neste celular", el("p", "Quando algo depender de você, o aviso chega aqui."), abre, copia, instalar(), botao("Desativar avisos", desativa, "lk"));
  tela("Falta ligar ao Painel", lista(["Copie o código deste aparelho.", "No Painel, toque em Mais e em “Avisos no celular”.", "Cole o código. Um aviso de teste chega aqui em seguida."]), copia, instalar(), el("p", "O código só serve para mandar avisos a este aparelho. Não mostre a outras pessoas.", { class: "su" }), botao("Desativar avisos", desativa, "lk"));
}
async function ativa() {
  if (ocupado) return; ocupado = true; erro = "";
  try {
    const p = await Notification.requestPermission(); // tem de vir direto do toque
    if (p === "granted") await (await navigator.serviceWorker.ready).pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(CHAVE) }); else if (p === "default") erro = "Para receber avisos, toque em Permitir quando o celular perguntar.";
  } catch (x) { console.warn(x); erro = "O celular não conseguiu ativar agora. Confira a internet e tente de novo."; }
  ocupado = false; await mostra(); t.focus({ preventScroll: true });
}
async function desativa() {
  if (ocupado) return; ocupado = true; erro = "";
  try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s) await s.unsubscribe(); await caches.delete("fq-avisos"); } catch (x) { console.warn(x); erro = "Não consegui desativar agora. Tente de novo."; }
  ocupado = false; await mostra(); t.focus({ preventScroll: true });
}
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); convite = e; mostra(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && !ocupado) mostra(); });
if ("serviceWorker" in navigator) { navigator.serviceWorker.register("sw.js").catch((x) => { console.warn(x); erro = "O aplicativo não terminou de abrir. Feche e abra de novo."; mostra(); }); navigator.serviceWorker.addEventListener("message", () => mostra()); }
direto().then((x) => x || mostra(), mostra);
