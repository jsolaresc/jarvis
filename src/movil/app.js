// Jarvis en el celular. Todo lo que hace pasa por /api de la PC con el token de este celular.
const $ = (s) => document.querySelector(s);
const ICONOS = {
  menos: '<path d="M5 12h14"/>',
  editar: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  celu: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  teclado: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  toque: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5A6.5 6.5 0 0 1 11.5 21h-.6a6 6 0 0 1-4.6-2.2L3.8 15.7a1.6 1.6 0 0 1 2.4-2.1L9 16"/>',
  clicder: '<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 3v6"/><path d="M12.5 3.5h3.5a2 2 0 0 1 2 2V9h-5.5z" fill="currentColor" stroke="none"/>',
  girar: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15"/><path d="M4 20v-5h5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6h.01"/>',
  adjuntar: '<path d="M12 5v14M5 12h14"/>',
  candado: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  puntos: '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
  teclas: '<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="13" width="7" height="7" rx="1.5"/><path d="M14 16.5h7M17.5 13v7"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  suspender: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  reiniciar: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
  atras: '<path d="M15 5l-7 7 7 7"/>',
  buscar: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  compartir: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4"/>',
  subir: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 20h14"/>',
  mouse: '<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 3v6"/>',
  lista: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  cuadricula: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  cafe: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c-.6.8-.6 1.7 0 2.5M12 3.5c-.6.8-.6 1.7 0 2.5"/>',
  cama: '<path d="M3 18V7M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="10.5" r="1.8"/>',
  auto: '<path d="M5 16V12l1.6-4.2A2 2 0 0 1 8.5 6.5h7a2 2 0 0 1 1.9 1.3L19 12v4"/><path d="M4 12h16v4H4z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/>',
  pesa: '<path d="M6 8v8M18 8v8M3.5 10v4M20.5 10v4M6 12h12"/>',
  pelota: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l3.5 2.5-1.3 4h-4.4l-1.3-4zM12 3.5v4M15.5 10l4-1.5M14.2 14l2.3 3.8M9.8 14l-2.3 3.8M8.5 10l-4-1.5"/>',
  libro: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/>',
  comida: '<path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M16 21V3c-2 1.5-3 4-3 7h3"/>',
  avion: '<path d="M10.5 13.5L4 11l1.5-1.5 6.5.5 4-4.5a1.8 1.8 0 0 1 2.5 2.5l-4.5 4 .5 6.5L13 20l-2.5-6.5z"/>',
  campana: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  corazon: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  codigo: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  pincel: '<path d="M14.5 4.5l5 5L11 18l-5-5z"/><path d="M6 13c-2 0-3 1.5-3 3.5V20h3.5c2 0 3.5-1 3.5-3"/>',
  pata: '<circle cx="7" cy="9" r="1.8"/><circle cx="17" cy="9" r="1.8"/><circle cx="10" cy="5.5" r="1.6"/><circle cx="14" cy="5.5" r="1.6"/><path d="M8.5 16.5c0-2.5 1.6-4.5 3.5-4.5s3.5 2 3.5 4.5c0 1.6-1.5 2.5-3.5 2.5s-3.5-.9-3.5-2.5z"/>',
  personas: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.5M17.5 14a5 5 0 0 1 3 5"/>',
  cohete: '<path d="M12 3c3 2.5 4.5 6 4 10l-2 3h-4l-2-3c-.5-4 1-7.5 4-10z"/><circle cx="12" cy="9.5" r="1.6"/><path d="M8 13l-2.5 2.5V19l3-1.5M16 13l2.5 2.5V19l-3-1.5M11 19.5h2"/>',
  fuego: '<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.4 2.6-5 3.6-8.4 1 1.4 1.6 2.6 1.6 4 1.6-1 2.4-3 2.4-5.5C17 7.5 18 10.5 18 15.4 18 18.6 15.6 21 12 21z"/>',
  alarma: '<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.5 1.5M4 5.5L6.5 3M20 5.5L17.5 3"/>',
  regalo: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9S10.5 4.5 8 4.8 7.2 9 12 9zM12 9s1.5-4.5 4-4.2.8 4.2-4 4.2z"/>',
  charla: '<path d="M4 5h16v11H9l-5 4z"/>',
  rayo: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  actualizar: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  bajar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  carpeta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  clip: '<path d="M4 7h16v10H4z"/><path d="M9 7l-2 -3M15 7l2 -3M8 12h8"/>',
  whatsapp: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2.3-2.3l.8-1-1-2z"/>',
  enviar: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  menu: '<circle cx="12" cy="5.5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="18.5" r="1.3"/>',
  anterior: '<path d="M18 5v14L8 12z"/><path d="M6 5v14"/>',
  siguiente: '<path d="M6 5v14l10-7z"/><path d="M18 5v14"/>',
  play: '<path d="M8 5.5v13l10-6.5z"/>',
  pausa: '<path d="M9 5v14M15 5v14"/>',
  juego: '<rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M7 10.5v3M5.5 12h3"/><circle cx="15.5" cy="11" r=".6"/><circle cx="17.8" cy="13" r=".6"/>',
  tele: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 20h8"/>',
  mensaje: '<path d="M4 5h16v11H9l-5 4z"/>',
  luz: '<path d="M9 17h6M10 20h4M12 3a6 6 0 0 0-3.5 10.9c.5.4.5 1 .5 1.6h6c0-.6 0-1.2.5-1.6A6 6 0 0 0 12 3z"/>',
  musica: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  casa: '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>',
  luna: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  estrella: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z"/>',
  camara: '<path d="M4 7h3l2-2h6l2 2h3v12H4z"/><circle cx="12" cy="13" r="3.5"/>',
  auriculares: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  parlante: '<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3"/><circle cx="12" cy="7" r="1"/>',
  apagar: '<path d="M12 3v9"/><path d="M6.3 6.3a8 8 0 1 0 11.4 0"/>',
  reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
  nube: '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/>',
  lluvia: '<path d="M7 15h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 6.5 4.3 4.3 0 0 0 7 15z"/><path d="M9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  nota: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
  modos: '<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  mas: '<path d="M12 5v14M5 12h14"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  ojo: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  expandir: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  agarrar: '<circle cx="9" cy="6" r="1.2" fill="currentColor"/><circle cx="15" cy="6" r="1.2" fill="currentColor"/><circle cx="9" cy="12" r="1.2" fill="currentColor"/><circle cx="15" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="18" r="1.2" fill="currentColor"/><circle cx="15" cy="18" r="1.2" fill="currentColor"/>',
  esquina: '<path d="M20 10v10H10M20 20L13 13"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
  arriba: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  abajo: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  ancho: '<path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/>',
  alto: '<path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4"/>',
  pintar: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>',
  cast: '<path d="M3 17a4 4 0 0 1 4 4M3 13a8 8 0 0 1 8 8M3 9a12 12 0 0 1 12 12"/><path d="M7 5h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3"/>',
  pc: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  tilde: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  mudo: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/>',
  trabajo: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
};
const svg = (n, t = 22) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[n] || ICONOS.rayo}</svg>`;
const h = (tag, props = {}, ...hijos) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v);
  }
  for (const x of hijos.flat()) if (x != null && x !== false) el.append(x);
  return el;
};

// ---------- App de Android ----------
// Este mismo código corre adentro de la app nativa (android-app/): ahí no hay service worker, la PC se busca
// en la Wi-Fi de casa (modo casa) y los archivos se guardan o comparten con Android.
const CAP = window.Capacitor;
const NATIVO = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const nativo = NATIVO ? (CAP.registerPlugin ? CAP.registerPlugin('JarvisNativo') : CAP.Plugins.JarvisNativo) : null;
const PUERTO_CASA = 47821;
const SIN_PC = 'Tu PC no responde.';

// ---------- Guardado local ----------
const guardado = {
  get token() { try { return localStorage.getItem('jarvis.token') || ''; } catch { return ''; } },
  set token(v) { try { if (v) localStorage.setItem('jarvis.token', v); else localStorage.removeItem('jarvis.token'); } catch {} },
  leer(k, def) { try { const v = localStorage.getItem(`jarvis.${k}`); return v == null ? def : JSON.parse(v); } catch { return def; } },
  escribir(k, v) { try { localStorage.setItem(`jarvis.${k}`, JSON.stringify(v)); } catch {} },
};

// ---------- Pedidos a la PC ----------
// En la app de Android, la PC elegida: { base: 'http://192.168.0.10:47821', id, nombre }. En el navegador, la misma página.
const pcElegida = () => (NATIVO ? guardado.leer('pc', null) : null);
// Desde afuera: la PC tiene una dirección pública https (Tailscale Funnel, en la PC). El celular entra con sus datos, sin VPN.
let modoAfuera = false; let baseAfuera = '';
// ¿El celular está con datos móviles? (solo para avisar antes de pasar archivos grandes)
let conDatos = false;
// Si la app se cerró sola la última vez (no respondía o falló), se guarda el motivo que da Android y se manda al
// Historial de la PC: así se puede ver qué pasó.
async function revisarCierres() {
  if (!NATIVO || !nativo.cierres) return;
  try {
    const visto = guardado.leer('cierres.visto', 0);
    const nuevos = ((await nativo.cierres()).cierres || []).filter((x) => Number(x.cuando) > visto);
    if (!nuevos.length) return;
    guardado.escribir('cierres', [...nuevos, ...guardado.leer('cierres', [])].slice(0, 5));
    guardado.escribir('cierres.visto', Math.max(...nuevos.map((x) => Number(x.cuando) || 0)));
    if (guardado.token) api('/api/diagnostico', { metodo: 'POST', cuerpo: { cierres: nuevos } }).catch(() => {});
  } catch {}
}
setTimeout(revisarCierres, 4000);
// Lo que quedó guardado adentro de la app (versiones anteriores) pasa una vez a la carpeta Jarvis de la Galería.
async function pasarViejosAGaleria() {
  if (!enGaleria() || guardado.leer('galeria.migrado', false)) return;
  const viejos = local.lista().filter((x) => !x.uri);
  let pasados = 0;
  for (const it of viejos) {
    try {
      const blob = await local.blob(it.id);
      const r = await aAndroid(blob, it.nombre, 'galeria');
      if (!r || !r.uri) break; // este Android no tiene la carpeta (o la app es vieja): se deja como está
      await (await local.cache()).delete(local.clave(it.id));
      local.escribir(local.lista().map((x) => (x.id === it.id ? { ...x, uri: r.uri, mime: r.mime || x.mime, donde: r.donde } : x)));
      pasados++;
    } catch { /* si uno falla, sigue con el resto */ }
  }
  guardado.escribir('galeria.migrado', true);
  if (pasados) aviso(`Pasé ${pasados} ${pasados === 1 ? 'archivo' : 'archivos'} a la carpeta Jarvis: ya se ven en la Galería.`, { tipo: 'bien', ms: 7000 });
}
setTimeout(() => pasarViejosAGaleria().catch(() => {}), 6000);
async function revisarRed() { if (!NATIVO || !nativo.enWifi) return; try { conDatos = !(await nativo.enWifi()).wifi; } catch {} }
const baseActual = () => { const pc = pcElegida(); return !pc ? '' : modoAfuera && baseAfuera ? baseAfuera : pc.base; };
const u = (ruta) => { const b = baseActual(); return b && typeof ruta === 'string' && ruta.startsWith('/api/') ? b + ruta : ruta; };
// Videos, audios y miniaturas: en la app de Android pasan por la propia app (https://localhost/pc/…), que se los pide a la PC.
// Así el WebView los trata como propios (sin bloqueos por venir de otra dirección) y se pueden adelantar.
// Desde afuera van directo a la dirección pública (https): el atajo de la app solo conoce la de casa.
const medio = (ruta) => (NATIVO && !modoAfuera && pcElegida() && typeof ruta === 'string' && ruta.startsWith('/api/') ? `/pc${ruta}` : u(ruta));
class SinPC extends Error {}
// Jarvis solo en el celular (sin PC vinculada): se eligió en la configuración inicial.
function soloCelu() { return !guardado.token && !!guardado.leer('solo', false); }
class NoVinculado extends Error {}
async function api(ruta, { metodo = 'GET', cuerpo, espera = 20000, base, reintento = false } = {}) {
  if (!base && soloCelu()) throw new SinPC('No hay una PC vinculada.'); // Jarvis solo en el celular: ni se intenta
  const ctrl = new AbortController();
  const reloj = setTimeout(() => ctrl.abort(), espera);
  let r;
  try {
    r = await fetch(base ? base + ruta : u(ruta), {
      method: metodo, signal: ctrl.signal, cache: 'no-store',
      headers: { ...(guardado.token && !base ? { Authorization: `Bearer ${guardado.token}` } : {}), ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    clearTimeout(reloj);
    // En la app de Android: quizás el router le cambió la IP a la PC. Se la busca y se prueba de nuevo.
    if (NATIVO && !base && !reintento && pcElegida() && await elegirCamino()) return api(ruta, { metodo, cuerpo, espera, reintento: true });
    throw new SinPC('Tu PC no responde.');
  } finally { clearTimeout(reloj); }
  let dato = {};
  try { dato = await r.json(); } catch {}
  if (r.status === 401 && ruta !== '/api/vincular') { guardado.token = ''; mostrarVincular('Este celular ya no está vinculado. Pedí un código nuevo en la PC.'); throw new NoVinculado(dato.error || 'No vinculado.'); }
  if (r.status === 502 || r.status === 503 || r.status === 504) throw new SinPC('Tu PC no responde.');
  if (!r.ok) throw new Error(dato.error || `Error ${r.status}`);
  return dato;
}

// ---------- Buscar la PC en la Wi-Fi (app de Android) ----------
// Pregunta /api/hola a cada dirección de la red del celular (las 254 de un /24), de a muchas por vez.
async function buscarPCs({ alEncontrar = () => {}, primero } = {}) {
  const { ip } = await nativo.red().catch(() => ({ ip: '' }));
  if (!ip) return [];
  const red = ip.split('.').slice(0, 3).join('.');
  const candidatas = [];
  if (primero) candidatas.push(primero);
  for (let i = 1; i < 255; i++) { const x = `${red}.${i}`; if (x !== ip && x !== primero) candidatas.push(x); }
  const halladas = [];
  const probar = async (host) => {
    const base = `http://${host}:${PUERTO_CASA}`;
    const ctrl = new AbortController(); const reloj = setTimeout(() => ctrl.abort(), 1500);
    try {
      const r = await fetch(`${base}/api/hola`, { signal: ctrl.signal, cache: 'no-store' });
      const d = await r.json();
      if (d && d.jarvis && d.pc && d.pc.id) { const pc = { base, id: d.pc.id, nombre: d.pc.nombre || host, ip: host }; halladas.push(pc); alEncontrar(pc); }
    } catch {} finally { clearTimeout(reloj); }
  };
  const cola = [...candidatas];
  await Promise.all(Array.from({ length: 48 }, async () => { while (cola.length) await probar(cola.shift()); }));
  return halladas;
}
// ¿La PC contesta en esta dirección?
async function responde(base, ms = 1500) {
  const ctrl = new AbortController(); const reloj = setTimeout(() => ctrl.abort(), ms);
  try { const r = await fetch(`${base}/api/hola`, { signal: ctrl.signal, cache: 'no-store' }); const d = await r.json(); return !!(d && d.jarvis); } catch { return false; } finally { clearTimeout(reloj); }
}
// Cuando la PC no contesta: ¿fue un corte? ¿estoy afuera (Tailscale)? ¿volví a casa? ¿le cambió la IP?
let eligiendo = null;
function elegirCamino() {
  if (eligiendo) return eligiendo;
  eligiendo = (async () => {
    const pc = pcElegida();
    if (!pc) return false;
    if (!modoAfuera && await responde(pc.base)) return true;
    if (modoAfuera && await responde(pc.base)) { modoAfuera = false; ultimaSincro = 0; sincronizarAvisos(); return true; } // volví a casa
    if (pc.publica && await responde(pc.publica, 8000)) { baseAfuera = pc.publica; if (!modoAfuera) { modoAfuera = true; ultimaSincro = 0; sincronizarAvisos(); } return true; }
    return reencontrar();
  })().finally(() => { eligiendo = null; });
  return eligiendo;
}
let reencontrando = null; let ultimoReencuentro = 0;
function reencontrar() {
  const pc = pcElegida();
  if (!pc) return Promise.resolve(false);
  if (reencontrando) return reencontrando;
  if (Date.now() - ultimoReencuentro < 30000) return Promise.resolve(false);
  ultimoReencuentro = Date.now();
  reencontrando = (async () => {
    let hallada = null;
    await buscarPCs({ alEncontrar: (x) => { if (x.id === pc.id) hallada = x; } });
    if (hallada && hallada.base !== pc.base) { guardado.escribir('pc', { ...pc, base: hallada.base, ip: hallada.ip }); ultimaSincro = 0; return true; }
    return false;
  })().finally(() => { reencontrando = null; });
  return reencontrando;
}

// ---------- Ojos ----------
const pastilla = $('#pastilla');
let relojFase = null;
function fase(f, ms) {
  pastilla.dataset.fase = f;
  clearTimeout(relojFase);
  if (ms) relojFase = setTimeout(() => { pastilla.dataset.fase = conectado ? 'reposo' : 'dormido'; }, ms);
}

// ---------- Aviso arriba ----------
let relojAviso = null;
function aviso(texto, { tipo = '', ms = 3500, accion } = {}) {
  const a = $('#aviso');
  a.replaceChildren(h('span', {}, texto), accion ? h('button', { type: 'button', onclick: accion.hacer }, accion.texto) : '');
  a.className = tipo; a.hidden = !texto;
  clearTimeout(relojAviso);
  if (ms) relojAviso = setTimeout(() => { a.hidden = true; }, ms);
}

// ---------- Estado de la PC ----------
let estado = null;
let conectado = false;
let ultimaSincro = 0;
async function refrescar({ silencioso = false } = {}) {
  revisarRed();
  if (soloCelu()) { pintarEstadoSolo(); return; }
  try {
    estado = await api('/api/estado', { espera: 8000 });
    if (!conectado) { conectado = true; aviso(''); }
    pintarEstado();
    // La dirección para entrar desde afuera se aprende en casa. Nunca se borra por un momento en que la PC no la tenía lista
    // (por ejemplo, recién prendida o recién actualizada): antes eso dejaba al celular sin camino al salir de casa.
    if (NATIVO) { const pc = pcElegida(); const pub = (estado.afuera && estado.afuera.publica) || ''; if (pc && pub && pc.publica !== pub) guardado.escribir('pc', { ...pc, publica: pub }); }
    // Lo único que se muestra de la conexión: un ícono cuando el celular está en la misma Wi-Fi que la PC.
    $('#ind-wifi').hidden = modoAfuera;
    if (NATIVO && Date.now() - ultimaSincro > 5 * 60000) { ultimaSincro = Date.now(); sincronizarAvisos(); }
    if (pastilla.dataset.fase === 'dormido') fase('reposo');
    if (cola.length) mandarCola();
    // Lo que la PC pidió bajar al celular ("Al celular" en Descargas de la PC).
    for (const x of estado.encargos || []) pedirDescarga(x.url, x.modo, 'celular').then((r) => { if (!r.esperando) aviso(r.texto || 'Lo estoy bajando.', { tipo: 'bien' }); }).catch((e) => aviso(errorDe(e), { tipo: 'mal' }));
    // El cerebro del celular: las claves de IA de la PC, una vez por hora.
    if (Date.now() - guardado.leer('ia.cuando', 0) > 3600000) actualizarIA();
    if (estado.despertar && estado.despertar.mac) { const ant = guardado.leer('despertar', null) || {}; guardado.escribir('despertar', modoAfuera ? { ...estado.despertar, broadcast: ant.broadcast || estado.despertar.broadcast } : estado.despertar); }
    pintarVigilar();
    escucharNovedades();
    if (NATIVO) contarPresencia();
  } catch (e) {
    if (e instanceof SinPC) {
      conectado = false;
      $('#estado-pc').textContent = 'Tu PC no responde';
      $('#arriba').classList.add('sin-pc'); $('#ind-wifi').hidden = true;
      fase('dormido');
      const puedePrender = NATIVO && guardado.leer('despertar', null);
      if (!silencioso && hojaActual !== 'pc') aviso(textoSinPC(), { tipo: 'mal', ms: 0, accion: puedePrender ? { texto: 'Prender', hacer: () => prenderPC() } : { texto: 'Reintentar', hacer: () => refrescar() } });
      if (hojaActual === 'inicio') pintarInicio();
      if (hojaActual === 'pc') pintarPC();
    }
  }
}
// Por qué no contesta, lo más concreto posible.
function textoSinPC() {
  const pc = pcElegida();
  if (!NATIVO || !pc) return SIN_PC;
  if (!pc.publica) return SIN_PC;
  return 'Tu PC no responde.';
}
function pintarEstado() {
  const e = estado;
  $('#arriba').classList.remove('sin-pc');
  $('#pc').textContent = e.pc || 'Jarvis';
  const modo = (e.modos || []).find((m) => m.id === e.modo);
  $('#estado-pc').textContent = [modo ? `Modo ${modo.nombre.toLowerCase()}` : 'Conectado', e.conexion && e.conexion.sin ? 'la PC está sin internet' : '', e.whatsapp !== 'conectado' ? 'WhatsApp desconectado' : ''].filter(Boolean).join(', ');
  // Contactos para "Para" (sugerencias; también se puede escribir cualquier nombre o número).
  $('#contactos').replaceChildren(...['Yo', ...(e.contactos || [])].map((c) => h('option', { value: c })));
  pintarInicio();
  if (hojaActual === 'pc') pintarPC();
}

// ---------- Acciones ----------
async function accion(pedido, boton) {
  if (boton) boton.disabled = true;
  fase('pensando');
  try {
    const r = await api('/api/accion', { metodo: 'POST', cuerpo: pedido, espera: 120000 });
    fase('ok', 1400);
    aviso(r.texto || 'Listo.', { tipo: 'bien' });
    refrescar({ silencioso: true });
    return r;
  } catch (e) {
    if (e instanceof NoVinculado) return null;
    fase('error', 1800);
    if (e instanceof SinPC && ENCOLABLES.has(pedido.tipo)) { encolar({ tipo: 'accion', pedido, titulo: describirPedido(pedido) }); return null; }
    aviso(e instanceof SinPC ? 'Tu PC no responde: no se pudo hacer.' : e.message, { tipo: 'mal', ms: 6000 });
    return null;
  } finally { if (boton) boton.disabled = false; }
}

// ---------- Charla ----------
let charla = guardado.leer('charla', []);
function pintarCharla() {
  const ol = $('#mensajes');
  const sugerencias = [['¿Qué tengo hoy?', () => mandarTexto('¿Qué tengo hoy?')], ['Poné música', () => mandarTexto('Poné música')], ['Mandar un WhatsApp', () => editarWhatsApp()], ['Bajar un video', () => pegarLink()]];
  ol.replaceChildren(...(charla.length ? charla.map((m) => h('li', { class: m.quien }, m.texto))
    : [h('li', { class: 'vacio' }, h('div', { class: 'sugerencias' }, ...sugerencias.map(([t, fn]) => h('button', { type: 'button', onclick: fn }, t))))]));
  ol.scrollTop = ol.scrollHeight;
}
function sumar(quien, texto) {
  charla.push({ quien, texto, t: Date.now() });
  charla = charla.slice(-60);
  guardado.escribir('charla', charla);
  pintarCharla();
}
let ocupado = false;
// Quién entiende el pedido: la PC si está (y no elegiste que piense el celular); si no, el propio celular con la IA.
async function preguntarAJarvis(texto) {
  if (soloCelu() && !iaDisponible()) throw new Error('Para entenderte sin la PC hace falta una clave de IA gratuita: cargala en Ajustes → Tus claves de IA.');
  const enCelu = iaDisponible() && (soloCelu() || guardado.leer('ia.donde', 'auto') === 'celular');
  if (enCelu) return pensarEnCelu(texto);
  try { return await api('/api/texto', { metodo: 'POST', cuerpo: { texto }, espera: 120000 }); }
  catch (e) { if (e instanceof SinPC && iaDisponible()) return pensarEnCelu(texto); throw e; }
}
async function mandarTexto(t, { porVoz = false } = {}) {
  const texto = String(t || '').trim();
  if (!texto || ocupado) return;
  const link = linkDe(texto);
  if (link && (texto.replace(link, '').trim().split(/\s+/).filter(Boolean).length <= 4 || /baj|descarg|guard/i.test(texto))) { sumar('vos', texto); ofrecerDescarga(link); return; }
  ocupado = true;
  $('#respuestas-rapidas').hidden = true;
  sumar('vos', texto);
  const pensando = h('li', { class: 'jarvis pensando', 'aria-label': 'Jarvis está pensando' }, h('i'), h('i'), h('i'));
  $('#mensajes').append(pensando); $('#mensajes').scrollTop = 1e9;
  fase('pensando');
  try {
    // Sin la PC (o si elegiste que piense el celular), entiende el pedido el propio celular con tus claves de IA.
    const r = await preguntarAJarvis(texto);
    pensando.remove();
    if (r.texto || !r.enCelu) sumar('jarvis', r.texto || 'Listo.');
    if ((porVoz || guardado.leer('voz.leer', false)) && r.texto) leerEnVozAlta(r.texto);
    if (NATIVO) setTimeout(sincronizarAvisos, 1500); // por si fue "recordame…": que el celular ya lo tenga
    fase(/^(No pude|Algo falló)/.test(r.texto || '') ? 'error' : 'ok', 1400);
    // Jarvis preguntó "¿lo hago?": botones para contestar de un toque.
    if (r.espera || /\?\s*$/.test(r.texto || '')) {
      const rr = $('#respuestas-rapidas');
      rr.replaceChildren(...['Sí', 'No'].map((x) => h('button', { type: 'button', onclick: () => mandarTexto(x) }, x)));
      rr.hidden = false;
    }
    refrescar({ silencioso: true });
  } catch (e) {
    pensando.remove();
    if (e instanceof NoVinculado) return;
    if (e instanceof SinPC) { sumar('cola', 'Tu PC no responde: lo guardé y se lo mando apenas vuelva.'); encolar({ tipo: 'texto', texto, titulo: texto }, { silencioso: true }); }
    else sumar('error', e.message);
    fase('error', 1800);
  } finally { ocupado = false; }
}
const campoTexto = $('#texto');
campoTexto.addEventListener('input', () => { campoTexto.style.height = 'auto'; campoTexto.style.height = `${Math.min(140, campoTexto.scrollHeight)}px`; });
campoTexto.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer: fine)').matches) { e.preventDefault(); $('#form-texto').requestSubmit(); } });
$('#form-texto').addEventListener('submit', (e) => { e.preventDefault(); const t = campoTexto.value; campoTexto.value = ''; campoTexto.style.height = 'auto'; mandarTexto(t); });

// ---------- El cerebro del celular: entender pedidos sin la PC ----------
// La PC le pasa sus claves gratuitas (Groq, Gemini) si en Ajustes → Celular está permitido. El celular le pregunta al
// modelo con herramientas propias (abrir apps, alarmas, descargas al celular, rutinas…). Lo que necesita la PC queda en la fila.
// Primero tus claves propias (cargadas en el celular), después las que comparte la PC.
const provsIA = () => [...(guardado.leer('ia.propias', []) || []), ...(guardado.leer('ia.proveedores', []) || [])];
const iaDisponible = () => provsIA().length > 0;
// "Copiar todo de la PC": claves de IA, nombre y ciudad. Corre solo (al vincular y una vez por hora), así un celular
// que ya estaba vinculado queda listo para andar sin la PC sin preguntarle nada a nadie.
async function actualizarIA() {
  try {
    const r = await api('/api/ia', { espera: 20000 });
    guardado.escribir('ia.proveedores', r.proveedores || []); guardado.escribir('ia.cuando', Date.now());
    const p = r.perfil || {};
    if (p.nombre && !guardado.leer('nombre', '')) guardado.escribir('nombre', p.nombre);
    if (p.ciudad && !guardado.leer('ia.ciudad', '')) guardado.escribir('ia.ciudad', p.ciudad);
    if (guardado.leer('copiarAvisar', false)) {
      guardado.escribir('copiarAvisar', false);
      const que = [(r.proveedores || []).length ? 'tus claves de IA' : '', p.nombre ? 'tu nombre' : '', p.ciudad ? 'tu ciudad' : ''].filter(Boolean);
      if (que.length) aviso(`Copié de la PC ${que.join(', ').replace(/, ([^,]*)$/, ' y $1')}: el celular también anda con la PC apagada.`, { tipo: 'bien', ms: 8000 });
    }
  } catch {}
}
async function httpIA(url, { metodo = 'GET', cabeceras = {}, cuerpo, espera = 60000 } = {}) {
  if (NATIVO && nativo.http) {
    const r = await nativo.http({ url, metodo, cabeceras, cuerpo: cuerpo === undefined ? undefined : JSON.stringify(cuerpo), espera });
    let dato = {}; try { dato = JSON.parse(r.cuerpo || '{}'); } catch {}
    return { status: r.status, dato };
  }
  const r = await fetch(url, { method: metodo, headers: { ...cabeceras, ...(cuerpo !== undefined ? { 'Content-Type': 'application/json' } : {}) }, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo) });
  let dato = {}; try { dato = await r.json(); } catch {}
  return { status: r.status, dato };
}
const fn = (name, description, properties = {}, required = []) => ({ type: 'function', function: { name, description, parameters: { type: 'object', properties, required } } });
const txt = (description) => ({ type: 'string', description });
const HERRAMIENTAS_CELU = [
  fn('abrir_app', 'Abre una app del celular.', { nombre: txt('Nombre de la app') }, ['nombre']),
  fn('abrir_link', 'Abre un link https.', { url: txt('https://…') }, ['url']),
  fn('whatsapp', 'Deja armado un WhatsApp (lo manda el usuario).', { numero: txt('Con código de país, vacío = elegir en WhatsApp'), mensaje: txt('Mensaje') }, ['mensaje']),
  fn('llamar', 'Llama a un número.', { numero: txt('Número') }, ['numero']),
  fn('alarma', 'Pone una alarma en el reloj del celular.', { hora: txt('HH:MM'), texto: txt('Nombre opcional') }, ['hora']),
  fn('temporizador', 'Pone un temporizador.', { minutos: { type: 'number' } }, ['minutos']),
  fn('recordatorio', 'Avisa en el celular en un momento.', { texto: txt('Qué recordar'), cuando: txt('Fecha y hora local, AAAA-MM-DDTHH:MM') }, ['texto', 'cuando']),
  fn('clima', 'Pronóstico del tiempo.', { lugar: txt('Ciudad (vacío = la del usuario)') }),
  fn('musica', 'Busca música en YouTube Music.', { busqueda: txt('Canción, artista o género') }, ['busqueda']),
  fn('descargar', 'Baja un video o audio de un link.', { url: txt('Link'), modo: { type: 'string', enum: ['video', 'audio'] }, donde: { type: 'string', enum: ['celular', 'pc'] } }, ['url']),
  fn('rutina', 'Hace una rutina (del celular o de la PC) por su nombre.', { nombre: txt('Nombre') }, ['nombre']),
  fn('pedir_a_la_pc', 'Lo que solo puede hacer la PC (programas, juegos, teles, luces, WhatsApp desde la PC, clips). Si la PC no está, queda en la fila.', { pedido: txt('El pedido, tal cual') }, ['pedido']),
  fn('terminar', 'No era un pedido: no contestes nada.'),
];
let charlaCelu = [];
async function herramientaCelu(nombre, a = {}) {
  switch (nombre) {
    case 'abrir_app': return pasoCelu({ tipo: 'app', app: a.nombre });
    case 'abrir_link': return pasoCelu({ tipo: 'link', url: a.url });
    case 'whatsapp': return pasoCelu({ tipo: 'whatsapp', numero: a.numero, mensaje: a.mensaje });
    case 'llamar': return pasoCelu({ tipo: 'llamar', numero: a.numero });
    case 'alarma': return pasoCelu({ tipo: 'alarma', hora: a.hora, texto: a.texto });
    case 'temporizador': return pasoCelu({ tipo: 'temporizador', minutos: a.minutos });
    case 'recordatorio': {
      const cuando = new Date(a.cuando).getTime();
      if (!(cuando > Date.now())) throw new Error('Esa hora ya pasó.');
      const l = recordatoriosCelu().filter((x) => x.cuando > Date.now());
      l.push({ id: `rc|${Date.now().toString(36)}|${cuando}`, cuando, titulo: 'Recordatorio', texto: String(a.texto || '').slice(0, 200), tipo: 'recordatorio' });
      guardado.escribir('recordatorios.celu', l); sincronizarAvisos();
      return `Te aviso ${new Date(cuando).toLocaleString('es-AR', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}`;
    }
    case 'clima': return climaCelu(a.lugar);
    case 'musica': await abrirEnlace(`https://music.youtube.com/search?q=${encodeURIComponent(a.busqueda || '')}`); return 'Abrí YouTube Music con la búsqueda';
    case 'descargar': { const r = await pedirDescarga(a.url, a.modo === 'audio' ? 'audio' : 'video', a.donde === 'pc' ? 'pc' : 'celular'); return r.esperando ? 'Para bajarlo en el celular hace falta instalar su componente de descargas: le mostré cómo.' : (r.texto || 'Bajando'); }
    case 'rutina': {
      const q = String(a.nombre || '').toLowerCase();
      const rc = rutinasCelu().find((r) => r.nombre.toLowerCase() === q) || rutinasCelu().find((r) => r.nombre.toLowerCase().includes(q));
      if (rc) { const x = await correrRutinaCelu(rc); return x.ok ? `Hice "${rc.nombre}"` : x.errores.join('; '); }
      const rp = (estado && estado.rutinas || []).find((r) => primerNombre(r.nombre).toLowerCase().includes(q));
      if (!rp) throw new Error(`No tengo una rutina "${a.nombre}".`);
      return pasoCelu({ tipo: 'rutina_pc', rutina: rp.id });
    }
    case 'pedir_a_la_pc': return pasoCelu({ tipo: 'pedido_pc', texto: a.pedido });
    default: throw new Error(`No sé hacer "${nombre}".`);
  }
}
const recordatoriosCelu = () => { const l = guardado.leer('recordatorios.celu', []); return Array.isArray(l) ? l : []; };
async function climaCelu(lugar) {
  const ciudad = String(lugar || guardado.leer('ia.ciudad', '') || 'Buenos Aires');
  const g = await httpIA(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ciudad)}&count=1&language=es`);
  const p = (g.dato.results || [])[0]; if (!p) throw new Error(`No encontré "${ciudad}".`);
  const c = await httpIA(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=3`);
  const d = c.dato; if (!d.current) throw new Error('No pude ver el clima.');
  return JSON.stringify({ lugar: p.name, ahora: d.current.temperature_2m, codigo: d.current.weather_code, dias: (d.daily.time || []).map((t, i) => ({ dia: t, max: d.daily.temperature_2m_max[i], min: d.daily.temperature_2m_min[i], lluvia: d.daily.precipitation_probability_max[i] })) });
}
async function preguntarIA(mensajes) {
  const provs = provsIA();
  let ultimo = null;
  for (const p of provs) {
    for (const modelo of p.modelos || []) {
      try {
        const r = await httpIA(`${p.base}/chat/completions`, { metodo: 'POST', cabeceras: { Authorization: `Bearer ${p.clave}`, 'Content-Type': 'application/json' }, cuerpo: { model: modelo, messages: mensajes, tools: HERRAMIENTAS_CELU, temperature: 0.4, ...(/gpt-oss/.test(modelo) ? { reasoning_effort: 'low' } : {}) }, espera: 60000 });
        if (r.status === 401 || r.status === 403) { ultimo = new Error(`${p.nombre}: la clave no anda.`); break; }
        if (r.status >= 400) { ultimo = new Error(`${p.nombre}: ${(r.dato.error && r.dato.error.message) || r.status}`); continue; }
        const m = r.dato.choices && r.dato.choices[0] && r.dato.choices[0].message;
        if (m) return m;
      } catch (e) { ultimo = e; }
    }
  }
  throw ultimo || new Error('No hay ninguna clave de IA: cargala en Ajustes.');
}
async function pensarEnCelu(texto) {
  const ahora = new Date();
  const rutinas = [...rutinasCelu().map((r) => r.nombre), ...((estado && estado.rutinas) || []).map((r) => primerNombre(r.nombre))].filter(Boolean);
  const sistema = `Sos Jarvis, un asistente de voz argentino: contestás en castellano rioplatense, corto y cálido, sin emojis ni formato. Ahora estás en el celular del usuario${soloCelu() ? ', que no tiene una PC vinculada (no uses pedir_a_la_pc)' : conectado ? '' : ' y la PC no está disponible'}.${guardado.leer('nombre', '') ? ` Se llama ${guardado.leer('nombre', '')}.` : ''} Hoy es ${ahora.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, son las ${ahora.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}. Usá las herramientas para hacer cosas; no inventes resultados. Lo que necesita la PC va con pedir_a_la_pc. Si no era un pedido, usá terminar. Rutinas: ${rutinas.join(', ') || 'ninguna'}.`;
  charlaCelu = [...charlaCelu.slice(-8), { role: 'user', content: texto }];
  const mensajes = [{ role: 'system', content: sistema }, ...charlaCelu];
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const m = await preguntarIA(mensajes);
    const llamadas = m.tool_calls || [];
    if (!llamadas.length) {
      const dicho = String(m.content || '').trim() || 'Listo.';
      charlaCelu.push({ role: 'assistant', content: dicho });
      return { texto: dicho, enCelu: true };
    }
    mensajes.push({ role: 'assistant', content: m.content || '', tool_calls: llamadas });
    for (const ll of llamadas) {
      const nombre = ll.function && ll.function.name;
      if (nombre === 'terminar') return { texto: '', enCelu: true };
      let args = {}; try { args = JSON.parse((ll.function && ll.function.arguments) || '{}'); } catch {}
      let resultado;
      try { resultado = String(await herramientaCelu(nombre, args) || 'Hecho'); } catch (e) { resultado = `Error: ${e.message}`; }
      mensajes.push({ role: 'tool', tool_call_id: ll.id, content: resultado });
    }
  }
  return { texto: 'Listo.', enCelu: true };
}

// ---------- Archivos guardados en este celular ----------
// En la app de Android (Android 10 o más nuevo) van a la carpeta "Jarvis" del celular, que se ve en la Galería:
// fotos y videos en Imágenes/Jarvis, audios en Música/Jarvis, el resto en Descargas/Jarvis. Los baja Android
// directo (de la PC, de yt-dlp o de un video editado), sin pasar por la página. Si no se puede, quedan dentro de la
// app (Cache Storage), como antes. La lista con nombre/tipo/tamaño va aparte.
const enGaleria = () => NATIVO && MEDIOS && typeof MEDIOS.guardarPublico === 'function' && guardado.leer('galeria', true);
const dondeQuedo = (it) => (it && it.uri ? (String(it.mime || '').match(/^(image|video)\//) ? 'Galería → Jarvis' : String(it.mime || '').startsWith('audio/') ? 'Música → Jarvis' : 'Descargas → Jarvis') : 'Este celular');
const destinoCelu = () => (enGaleria() ? 'galeria' : 'descargas');
const textoDonde = (donde) => String(donde || 'Download/Jarvis').replace('Pictures/', 'Galería → ').replace('Music/', 'Música → ').replace('Download/', 'Descargas → ');
const srcPublico = (uri) => `/publico?u=${encodeURIComponent(uri)}`;
const local = {
  cache: () => caches.open('jarvis-archivos'),
  lista() { return guardado.leer('archivos', []); },
  escribir(l) { guardado.escribir('archivos', l); },
  clave: (id) => `/local/${id}`,
  async guardarDesde(url, meta, alAvanzar = () => {}, { conToken = false } = {}) {
    if (enGaleria() && (url.startsWith('/trabajo/') || url.startsWith('/api/'))) {
      try { return await local.guardarEnGaleria(url, meta, alAvanzar); }
      catch (e) { if (e.code !== 'SIN_GALERIA' && !/not implemented|no está implementado/i.test(e.message)) throw e; }
    }
    const directo = !NATIVO || conToken || modoAfuera; // los enlaces de clips pasan por la app; lo demás va con el token
    const r = await fetch(directo ? u(url) : medio(url), { headers: directo ? { Authorization: `Bearer ${guardado.token}` } : {}, cache: 'no-store' });
    if (!r.ok || !r.body) throw new Error(r.status === 404 ? 'El archivo ya no está en la PC.' : `La PC contestó ${r.status}.`);
    const total = Number(r.headers.get('content-length')) || meta.bytes || 0;
    let n = 0;
    const lector = r.body.getReader();
    const flujo = new ReadableStream({
      async pull(c) {
        const { done, value } = await lector.read();
        if (done) { c.close(); return; }
        n += value.length; alAvanzar(total ? n / total : 0); c.enqueue(value);
      },
      cancel(m) { lector.cancel(m); },
    });
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    const tipoMime = r.headers.get('content-type') || 'application/octet-stream';
    await (await local.cache()).put(local.clave(id), new Response(flujo, { headers: { 'Content-Type': tipoMime } }));
    if (total && n !== total) { await local.borrar(id); throw new Error('Se cortó a mitad de camino. Probá de nuevo.'); }
    const item = { id, nombre: meta.nombre, tipo: meta.tipo, bytes: n, fecha: Date.now(), mime: tipoMime };
    if (meta.tipo !== 'audio') item.miniatura = await local.cuadro(id).catch(() => '');
    local.escribir([item, ...local.lista()]);
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch {}
    return item;
  },
  async guardarEnGaleria(url, meta, alAvanzar) {
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    const oyente = await MEDIOS.addListener('publicoProgreso', (x) => { if (x.id === id) alAvanzar(x.total ? x.n / x.total : 0); }).catch(() => null);
    try {
      const origen = url.startsWith('/trabajo/') ? { origen: `trabajo:${decodeURIComponent(url.slice(9))}` } : { url: baseActual() + url, cabeceras: { Authorization: `Bearer ${guardado.token}` } };
      const r = await MEDIOS.guardarPublico({ id, nombre: meta.nombre, mime: meta.mime || '', ...origen });
      const item = { id, nombre: meta.nombre, tipo: meta.tipo, bytes: r.bytes, fecha: Date.now(), mime: r.mime, uri: r.uri, donde: r.donde };
      if (/^(video|image)\//.test(r.mime)) item.miniatura = await local.cuadro(id, { src: srcPublico(r.uri), imagen: r.mime.startsWith('image/') }).catch(() => '');
      local.escribir([item, ...local.lista()]);
      alAvanzar(1);
      return item;
    } finally { if (oyente && oyente.remove) oyente.remove(); }
  },
  item: (id) => local.lista().find((x) => x.id === id),
  // Para reproducir o mostrar: lo de la Galería se lee directo (se puede adelantar); lo viejo, desde la app.
  async src(id) { const it = local.item(id); return it && it.uri ? srcPublico(it.uri) : URL.createObjectURL(await local.blob(id)); },
  // Un cuadro del video (a 1 s, o al medio si es más corto), o la foto, chiquito, para la lista.
  async cuadro(id, { src = '', imagen = false } = {}) {
    if (imagen) {
      const im = new Image(); im.src = src;
      await new Promise((ok, mal) => { im.onload = ok; im.onerror = mal; setTimeout(mal, 8000); });
      const c = document.createElement('canvas'); c.width = 208; c.height = Math.round(208 * (im.naturalHeight / im.naturalWidth || 1));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.7);
    }
    const u = src || URL.createObjectURL(await local.blob(id));
    try {
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = u;
      await new Promise((ok, mal) => { v.onloadedmetadata = ok; v.onerror = mal; setTimeout(mal, 8000); });
      v.currentTime = Math.min(1, (v.duration || 2) / 2);
      await new Promise((ok, mal) => { v.onseeked = ok; v.onerror = mal; setTimeout(mal, 8000); });
      const c = document.createElement('canvas');
      c.width = 208; c.height = Math.round(208 * (v.videoHeight / v.videoWidth || 9 / 16));
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.7);
    } finally { if (!src) URL.revokeObjectURL(u); }
  },
  async blob(id) {
    const it = local.item(id);
    if (it && it.uri) { const r = await fetch(srcPublico(it.uri)); if (!r.ok) throw new Error('Ese archivo ya no está en el celular (¿lo borraste de la Galería?).'); return r.blob(); }
    const r = await (await local.cache()).match(local.clave(id));
    if (!r) throw new Error('Ese archivo ya no está en el celular.');
    return r.blob();
  },
  async borrar(id) {
    const it = local.item(id);
    if (it && it.uri && MEDIOS) await MEDIOS.borrarPublico({ uri: it.uri }).catch(() => {});
    await (await local.cache()).delete(local.clave(id));
    local.escribir(local.lista().filter((x) => x.id !== id));
  },
};

// ---------- Descargar ----------
// Un link suelto o dentro de un texto ("Mirá esto https://youtu.be/…"), como llega al compartir desde otra app.
const linkDe = (t) => { const m = /https?:\/\/[^\s<>"']+/i.exec(String(t || '')); return m ? m[0].replace(/[).,;]+$/, '') : ''; };
// La Charla ofrece cómo bajar un link: al celular, solo el audio o a la PC.
function ofrecerDescarga(link) {
  const sitio = (() => { try { return new URL(link).hostname.replace(/^www\./, ''); } catch { return 'ese link'; } })();
  const pedir = async (modo, para, b) => {
    caja.querySelectorAll('button').forEach((x) => { x.disabled = true; });
    try {
      const r = await pedirDescarga(link, modo, para);
      caja.remove(); if (!r.esperando) sumar('jarvis', r.texto || 'Lo estoy bajando.');
    } catch (e) { caja.querySelectorAll('button').forEach((x) => { x.disabled = false; }); aviso(errorDe(e), { tipo: 'mal' }); }
  };
  const caja = h('li', { class: 'jarvis oferta' }, h('span', {}, `¿Cómo bajo lo de ${sitio}?`),
    h('div', { class: 'fichas-resp' },
      h('button', { type: 'button', class: 'on', onclick: (ev) => pedir('video', 'celular', ev.currentTarget) }, 'Video al celular'),
      h('button', { type: 'button', onclick: (ev) => pedir('audio', 'celular', ev.currentTarget) }, 'Solo audio'),
      h('button', { type: 'button', onclick: (ev) => pedir('video', 'pc', ev.currentTarget) }, 'En la PC')));
  $('#mensajes').append(caja); $('#mensajes').scrollTop = 1e9;
}
// Bajar un link: el mismo pedido desde la Charla, la hoja "Descargar", el widget o un atajo.
// "Al celular" lo baja el propio celular (yt-dlp en la app de Android), haya PC o no. "En la PC" lo baja la PC
// (si no contesta, queda en la fila). Si el celular no puede, la PC lo baja y el celular se lo trae, como antes.
async function pedirDescarga(link, modo, para) {
  if (para === 'celular' && MEDIOS && typeof MEDIOS.ytdlDescargar === 'function' && guardado.leer('descarga.enCelular', true)) {
    const ex = await MEDIOS.extraEstado().catch(() => ({ instalado: false }));
    if (ex.instalado && !ex.viejo) { bajarEnCelular(link, modo); return { texto: `Lo bajo acá en el celular (${modo === 'audio' ? 'solo el audio' : 'video'}).` }; }
    // Sin el componente: se ofrece instalarlo y, al volver del instalador, sigue sola con esta descarga.
    // Con PC vinculada también se puede elegir que la baje la PC (como antes).
    ofrecerExtra(ex.viejo, { link, modo });
    return { texto: '', esperando: true };
  }
  if (soloCelu()) throw new Error(para === 'pc' ? 'Para bajar en la PC, vinculá tu PC en Ajustes.' : 'Bajar en el celular anda en la app de Android.');
  return pedirDescargaPC(link, modo, para);
}
async function pedirDescargaPC(link, modo, para) {
  try {
    const r = await api('/api/descargas', { metodo: 'POST', cuerpo: { url: link, modo, calidad: guardado.leer('descarga.calidad', '1080'), para } });
    seguirDescargas();
    return r;
  } catch (e) {
    if (e instanceof SinPC && para === 'pc') { encolar({ tipo: 'descarga', url: link, modo, titulo: `Bajar en la PC: ${link}` }, { silencioso: true }); return { texto: 'La PC no contesta: lo bajo en la PC cuando vuelva.' }; }
    throw e;
  }
}
// El extra "Jarvis Descargas" (yt-dlp y ffmpeg, ~35 MB): una app aparte, sin ícono, que se instala desde acá.
// Al actualizar Jarvis no se vuelve a bajar.
const URL_EXTRA = 'https://github.com/jsolaresc/jarvis/releases/latest/download/Jarvis-Descargas.apk';
// Igual que una actualización de Jarvis: se baja con su barra de avance, Android pide "Instalar" y, al volver, sigue
// solo con lo que estabas bajando. (Android no deja que una app ejecute programas que baja después de instalada:
// por eso yt-dlp viene en un paquete propio y no adentro de Jarvis.)
function ofrecerExtra(viejo = false, pendiente = null) {
  const hoja = editor(viejo ? 'Actualizar las descargas en el celular' : 'Bajar en el celular', [
    h('p', {}, viejo ? 'Hay una versión nueva del componente de descargas.' : 'Para bajar videos y audios en el propio celular, sin la PC, Jarvis necesita su componente de descargas (yt-dlp y ffmpeg).'),
    h('ul', { class: 'pasos' }, h('li', {}, 'Pesa unos 35 MB y se instala una sola vez.'), h('li', {}, 'Las actualizaciones de Jarvis no lo vuelven a bajar.'), h('li', {}, 'Android te va a mostrar "Instalar": es parte de Jarvis, sin ícono propio.')),
    h('div', { class: 'barra-extra', hidden: true }, h('div', { class: 'barra' }, h('i', { style: 'width:0%' })), h('span', { class: 'tenue' }, '')),
  ], [
    { texto: viejo ? 'Actualizar' : 'Instalar', clase: 'principal', hacer: async () => { await instalarExtra(pendiente); return false; } },
    ...(pendiente && !soloCelu() ? [{ texto: 'Que lo baje la PC', hacer: async () => { await pedirDescargaPC(pendiente.link, pendiente.modo, 'celular'); aviso('Lo baja la PC y el celular se lo trae.', { tipo: 'bien' }); } }] : []),
    { texto: 'Ahora no', clase: 'texto', hacer: () => true },
  ]);
  return hoja;
}
async function instalarExtra(pendiente = null) {
  const barra = $('.barra-extra'); const relleno = barra && barra.querySelector('i'); const texto = barra && barra.querySelector('span');
  if (barra) { barra.hidden = false; texto.textContent = 'Bajando…'; }
  const oyente = await nativo.addListener('actualizacion', (p) => { if (p && p.pct >= 0) { if (relleno) relleno.style.width = `${p.pct}%`; if (texto) texto.textContent = `Bajando… ${p.pct} %`; else aviso(`Bajando las descargas del celular: ${p.pct} %`, { ms: 0 }); } }).catch(() => null);
  try {
    const r = await nativo.actualizar({ url: URL_EXTRA });
    if (r && r.permiso === false) { if (texto) texto.textContent = 'Permití que Jarvis instale apps (se abrió el ajuste) y volvé a tocar Instalar.'; return; }
    if (texto) texto.textContent = 'Tocá "Instalar" en la pantalla de Android.';
    guardado.escribir('extra.esperando', { cuando: Date.now(), pendiente });
  } catch (e) { if (texto) texto.textContent = `No pude bajarlo: ${e.message}`; else aviso(`No pude bajarlo: ${e.message}`, { tipo: 'mal' }); }
  finally { if (oyente && oyente.remove) oyente.remove(); }
}
// Al volver del instalador de Android: si quedó instalado, se sigue con lo que estabas bajando.
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || !MEDIOS || typeof MEDIOS.extraEstado !== 'function') return;
  const esp = guardado.leer('extra.esperando', null);
  if (!esp || Date.now() - esp.cuando > 30 * 60000) return;
  const ex = await MEDIOS.extraEstado().catch(() => ({}));
  if (!ex.instalado || ex.viejo) return;
  guardado.escribir('extra.esperando', null);
  if (hojaEd.open) hojaEd.close();
  if (hojaActual === 'ajustes') pintarAjustes();
  if (esp.pendiente) { aviso('Listo: ya se puede bajar en el celular. Sigo con lo tuyo.', { tipo: 'bien' }); bajarEnCelular(esp.pendiente.link, esp.pendiente.modo); }
  else aviso('Listo: ya se puede bajar en el celular.', { tipo: 'bien' });
});
// Descargas que hace el propio celular: { id, nombre, modo, para: 'celular', estado, pct, error, enCelu: true }
const descargasCelu = [];
const todasLasDescargas = () => [...descargasCelu, ...descargas];
async function bajarEnCelular(link, modo) {
  const id = `c${Date.now().toString(36)}`;
  const d = { id, nombre: '', modo, para: 'celular', estado: 'bajando', pct: 0, error: '', enCelu: true };
  descargasCelu.unshift(d); pintarDescargas();
  const oyente = await MEDIOS.addListener('ytdlProgreso', (x) => {
    if (x.id !== id) return;
    d.pct = Math.max(0, Math.min(100, Math.round(Number(x.pct) || 0)));
    const m = /Destination: .*\/(?:ytdl-[^/]+\/)?(.+?)\.[a-z0-9]+$/i.exec(x.linea || ''); if (m && !d.nombre) d.nombre = m[1];
    pintarDescargas();
  }).catch(() => null);
  try {
    const r = await MEDIOS.ytdlDescargar({ id, url: link, modo, calidad: guardado.leer('descarga.calidad', '1080') });
    d.nombre = sinExt(r.nombre); d.estado = 'pasando'; d.pct = 100; pintarDescargas();
    await local.guardarDesde(`/trabajo/${encodeURIComponent(r.temp)}`, { nombre: r.nombre, tipo: modo === 'audio' ? 'audio' : 'video', bytes: r.bytes });
    MEDIOS.borrarTemp({ nombre: r.temp }).catch(() => {});
    d.estado = 'listo';
    aviso(`Listo: "${d.nombre}" está en ${dondeQuedo(local.lista()[0])}.`, { tipo: 'bien', ms: 5000, accion: { texto: 'Ver', hacer: () => irAUbicacion('celular') } });
    if (hojaActual === 'archivos') pintarArchivos();
    setTimeout(() => { const k = descargasCelu.indexOf(d); if (k >= 0) descargasCelu.splice(k, 1); pintarDescargas(); }, 8000);
  } catch (e) {
    d.estado = 'error'; d.error = /Unsupported URL|no es compatible/i.test(e.message) ? 'Ese sitio no se puede bajar.' : e.message;
    aviso(`No pude bajarlo en el celular: ${d.error}`, { tipo: 'mal', ms: 7000 });
  } finally { if (oyente && oyente.remove) oyente.remove(); pintarDescargas(); }
}
// La hoja "Descargar": pegás el link (si ya hay uno copiado, aparece solo) y elegís cómo.
async function abrirDescargar(link = '') {
  const campo = entrada(link, { type: 'url', placeholder: 'https://…', inputmode: 'url', autocomplete: 'off' });
  if (!link) { try { const l = linkDe(await navigator.clipboard.readText()); if (l) campo.value = l; } catch {} }
  const como = elegirDe(guardado.leer('descarga.como', 'video-celular'), [
    { valor: 'video-celular', nombre: 'Video, al celular' }, { valor: 'audio-celular', nombre: 'Solo el audio, al celular' }, { valor: 'video-pc', nombre: 'Video, en la PC' }, { valor: 'audio-pc', nombre: 'Solo el audio, en la PC' }]);
  editor('Descargar', [campoEd('Link', campo), campoEd('Cómo', como)], [
    { texto: 'Bajar', clase: 'principal', hacer: async () => {
      const l = linkDe(campo.value);
      if (!l) throw new Error('Pegá un link (YouTube, Instagram, TikTok, X…).');
      guardado.escribir('descarga.como', como.value);
      const [modo, para] = como.value.split('-');
      const r = await pedirDescarga(l, modo, para);
      if (r.esperando) return false; // quedó abierta la hoja del componente de descargas
      aviso(r.texto || 'Lo estoy bajando.', { tipo: 'bien', accion: { texto: 'Ver', hacer: () => irAUbicacion('raiz') } });
    } },
    { texto: 'Cancelar', clase: 'texto', hacer: () => true },
  ]);
  setTimeout(() => { if (!campo.value) campo.focus(); }, 60);
}
async function pegarLink() {
  irA('charla');
  try { const t = await navigator.clipboard.readText(); const l = linkDe(t); if (l) { mandarTexto(l); return; } } catch {}
  campoTexto.placeholder = 'Pegá acá el link'; campoTexto.focus();
}
// WhatsApp desde la PC (antes era una pestaña): a quién, qué y, si querés, con una foto de la webcam.
function editarWhatsApp(para = '') {
  const a = entrada(para || guardado.leer('wa.para', ''), { placeholder: 'Contacto, grupo o número', list: 'contactos', maxlength: '80' });
  const t = h('textarea', { rows: '3', maxlength: '4000', placeholder: 'Mensaje' });
  const foto = casilla(false, 'Con una foto de la webcam');
  editor('WhatsApp', [campoEd('Para', a), campoEd('Mensaje', t), foto.nodo], [
    { texto: 'Mandar', clase: 'principal', hacer: async () => {
      const c = a.value.trim(); const m = t.value.trim();
      if (!c) throw new Error('¿A quién?');
      if (!m && !foto.c.checked) throw new Error('Escribí el mensaje.');
      guardado.escribir('wa.para', c);
      const r = await accion(foto.c.checked ? { tipo: 'foto', contacto: c, ...(m ? { mensaje: m } : {}) } : { tipo: 'whatsapp', contacto: c, mensaje: m });
      if (r) sumar('jarvis', r.texto || `Listo, le mandé a ${c}.`);
    } },
    { texto: 'Cancelar', clase: 'texto', hacer: () => true },
  ]);
  setTimeout(() => (a.value ? t : a).focus(), 60);
}
// "+" de la Charla: lo que no es escribir.
function menuAdjuntar() {
  abrirLista('', [
    ...(soloCelu() ? [] : [{ icono: 'whatsapp', nombre: 'WhatsApp', fn: () => editarWhatsApp() }]),
    { icono: 'bajar', nombre: 'Descargar un video', fn: () => abrirDescargar() },
    ...(NATIVO ? [{ icono: 'clip', nombre: 'Editar un video del teléfono', fn: () => editarVideoDelTelefono() }] : []),
    ...(soloCelu() ? [] : [{ icono: 'subir', nombre: 'Subir un archivo a la PC', fn: () => $('#chat-archivo').click() }]),
    { icono: 'cerrar', nombre: 'Borrar la charla', fn: () => { charla = []; guardado.escribir('charla', charla); pintarCharla(); } },
  ]);
}
// Lo que se pidió desde este celular: progreso, y las que son para el celular se traen solas al terminar.
const trayendo = new Map(); // id -> fracción
let relojDescargas = null;
let descargas = [];
async function seguirDescargas() {
  clearTimeout(relojDescargas);
  try { descargas = (await api('/api/descargas', { espera: 8000 })).descargas || []; } catch { descargas = descargas || []; }
  for (const d of descargas) if (d.bajar && !trayendo.has(d.id)) traer(d);
  pintarDescargas();
  if (!document.hidden && descargas.some((d) => d.estado === 'bajando' || d.estado === 'espera' || trayendo.has(d.id))) relojDescargas = setTimeout(seguirDescargas, 1500);
}
async function traer(d) {
  trayendo.set(d.id, 0);
  try {
    await local.guardarDesde(d.bajar, { nombre: d.archivo || d.nombre, tipo: d.modo === 'audio' ? 'audio' : 'video', bytes: d.bytes }, (f) => { trayendo.set(d.id, f); pintarDescargas(); });
    await api('/api/descargas/recibido', { metodo: 'POST', cuerpo: { id: d.id } }).catch(() => {});
    aviso(`Listo: "${d.nombre || d.archivo}" está en ${dondeQuedo(local.lista()[0])}.`, { tipo: 'bien', ms: 5000, accion: { texto: 'Ver', hacer: () => irAUbicacion('celular') } });
    fase('ok', 1400);
  } catch (e) {
    aviso(`No pude traerlo al celular: ${e.message}`, { tipo: 'mal', ms: 7000 });
  } finally { trayendo.delete(d.id); seguirDescargas(); if (hojaActual === 'archivos') pintarArchivos(); }
}
function pintarDescargas() {
  // El widget "Descargar" grande muestra lo que se está bajando (sin pisar lo que estés escribiendo en él).
  if (hojaActual === 'inicio' && !editando && widgets.some((w) => w.tipo === 'descargar' && w.alto === 2) && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('.w-descargar'))) pintarInicio();
  const ul = $('#lista-descargas');
  const visibles = todasLasDescargas().filter((d) => d.enCelu || !(d.para === 'celular' && d.estado === 'listo' && !trayendo.has(d.id) && !d.bajar));
  ul.replaceChildren(...visibles.map((d) => {
    const t = trayendo.get(d.id);
    const pct = t !== undefined ? Math.round(t * 100) : d.pct;
    const que = d.estado === 'error' ? d.error : d.enCelu ? (d.estado === 'bajando' ? `El celular lo está bajando: ${d.pct}%` : d.estado === 'pasando' ? 'Guardándolo…' : 'Listo, está en el celular') : d.estado === 'espera' ? 'En la fila' : d.estado === 'bajando' ? `La PC lo está bajando: ${d.pct}%` : t !== undefined ? `Pasándolo al celular: ${pct}%` : d.para === 'pc' ? 'Listo, quedó en la PC' : 'Listo';
    return h('li', { class: d.estado === 'error' ? 'mal' : '' },
      h('span', { class: 'ic', html: svg(d.modo === 'audio' ? 'musica' : 'bajar') }),
      h('div', { class: 'datos' }, h('b', {}, d.nombre || (d.modo === 'audio' ? 'Audio' : 'Video')), h('span', {}, `${d.para === 'pc' ? 'Para la PC' : 'Para el celular'}. ${que}`),
        (d.estado === 'bajando' || t !== undefined) ? h('div', { class: 'progreso' }, h('i', { style: `width:${pct}%` })) : null));
  }));
}

// ---------- Archivos ----------
// Una raíz con "Ubicaciones" (Jarvis, Carpetas de la PC, Este celular, Fijadas) y un mismo explorador para todas.
let donde = guardado.leer('archivos.donde', 'raiz');
if (!['raiz', 'pc', 'celular', 'carpetas'].includes(donde)) donde = 'raiz';
let filtro = 'todo';
let enPC = [];
let busquedaArch = '';
const tam = (b) => (!b ? '' : b > 1e9 ? `${(b / 1e9).toFixed(1)} GB` : b > 1e6 ? `${Math.round(b / 1e6)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
const cuando = (t) => { const d = new Date(t); const hoy = new Date(); return d.toDateString() === hoy.toDateString() ? `hoy ${d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}` : d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }); };
const TIPO = { clip: 'Clip', video: 'Descarga', audio: 'Audio' };
const sinExt = (n) => String(n || '').replace(/ \[[^\]]+\](?=\.[a-z0-9]+$)/i, '').replace(/\.[a-z0-9]{2,4}$/i, '');
const NOMBRE_DONDE = { pc: 'Jarvis', celular: 'Este celular' };
document.querySelectorAll('#filtros [data-filtro]').forEach((b) => b.addEventListener('click', () => { filtro = b.dataset.filtro; pintarArchivos(); }));
$('#actualizar-archivos').innerHTML = svg('actualizar', 20);
$('#actualizar-archivos').addEventListener('click', () => cargarArchivos());
$('#arch-volver').innerHTML = svg('atras', 22);
$('#arch-volver').addEventListener('click', () => irAUbicacion('raiz'));
$('#arch-buscar').addEventListener('input', (e) => { busquedaArch = e.target.value; pintarArchivos(); });
function irAUbicacion(d, extra) {
  donde = d; filtro = 'todo'; guardado.escribir('archivos.donde', d);
  if (d === 'carpetas') { if (extra) entrarPC(extra.c, extra.r || ''); else if (!pcc.c) entrarPC(''); }
  if (hojaActual !== 'archivos') { irA('archivos'); return; }
  $('#s-archivos').scrollTop = 0;
  cargarArchivos();
}
async function cargarArchivos() {
  if (donde === 'carpetas') { pintarArchivos(); cargarCarpetaPC(); return; }
  if (donde !== 'celular') {
    try { enPC = (await api('/api/archivos')).archivos || []; $('#lista-archivos').dataset.error = ''; }
    catch (e) { enPC = []; $('#lista-archivos').dataset.error = e instanceof SinPC ? 'Tu PC no responde.' : e.message; }
  }
  pintarArchivos();
}
// Una fila de archivo de Jarvis o del celular (las mismas en la lista y en la búsqueda).
const filaArchivo = (a, enCel) => h('li', {},
  h('button', { type: 'button', class: 'abrir', 'aria-label': `Abrir ${sinExt(a.nombre)}`, onclick: () => abrirArchivo(a, enCel) },
    a.miniatura ? h('span', { class: 'mini' }, h('img', { src: enCel ? a.miniatura : medio(a.miniatura), alt: '', loading: 'lazy', onerror: (e) => e.target.replaceWith(h('span', { html: svg(a.tipo === 'audio' ? 'musica' : 'clip', 26) })) }))
      : h('span', { class: 'mini', html: svg(a.tipo === 'audio' ? 'musica' : 'clip', 26) }),
    h('span', { class: 'datos' }, h('b', {}, sinExt(a.nombre)), h('span', {}, [TIPO[a.tipo] || '', cuando(a.fecha), tam(a.bytes)].filter(Boolean).join(' · ')))));
function pintarRaiz() {
  const q = busquedaArch.trim().toLowerCase();
  $('#arch-resultados').hidden = !q; $('#arch-inicio').hidden = !!q;
  if (q) {
    const halla = (a) => sinExt(a.nombre).toLowerCase().includes(q);
    const l = [...enPC.filter(halla).map((a) => filaArchivo(a, false)), ...local.lista().filter(halla).map((a) => filaArchivo(a, true))];
    $('#lista-busqueda').replaceChildren(...(l.length ? l : [vacio('Nada con ese nombre.')]));
    return;
  }
  const recientes = enPC.slice().sort((a, b) => b.fecha - a.fecha).slice(0, 8);
  $('#recientes-titulo').hidden = !recientes.length;
  $('#recientes').replaceChildren(...recientes.map((a) => h('button', { type: 'button', class: 'reciente', 'aria-label': sinExt(a.nombre), onclick: () => abrirArchivo(a, false) },
    a.miniatura ? h('img', { src: medio(a.miniatura), alt: '', loading: 'lazy', onerror: (e) => e.target.remove() }) : h('span', { html: svg(a.tipo === 'audio' ? 'musica' : 'clip', 26) }),
    h('small', {}, sinExt(a.nombre)))));
  const fijadas = widgets.filter((w) => w.tipo === 'carpeta' && w.c);
  $('#ubicaciones').replaceChildren(
    ...(soloCelu() ? [] : [itemMas('pc', 'Jarvis', () => irAUbicacion('pc'), 'Clips, descargas y capturas'), itemMas('carpeta', 'Carpetas de la PC', () => irAUbicacion('carpetas'))]),
    itemMas('celu', 'Este celular', () => irAUbicacion('celular'), local.lista().length ? `${local.lista().length} ${local.lista().length === 1 ? 'archivo' : 'archivos'}` : ''),
    ...(NATIVO ? [itemMas('clip', 'Editar un video del teléfono', () => editarVideoDelTelefono(), 'De la galería, WhatsApp o Descargas, sin la PC')] : []),
    ...fijadas.map((w) => itemMas('estrella', w.nombre || 'Carpeta', () => irAUbicacion('carpetas', { c: w.c, r: w.r }))));
}
async function pintarArchivos() {
  const enCarpetas = donde === 'carpetas'; const enRaiz = donde === 'raiz';
  $('#arch-raiz').hidden = !enRaiz; $('#pcc').hidden = !enCarpetas; $('#arch-lista').hidden = enRaiz || enCarpetas;
  if (enRaiz) { pintarRaiz(); return; }
  if (enCarpetas) { pintarCarpetaPC(); return; }
  $('#arch-titulo').textContent = NOMBRE_DONDE[donde];
  $('#filtros').hidden = donde === 'celular';
  document.querySelectorAll('#filtros [data-filtro]').forEach((b) => { b.setAttribute('aria-checked', String(b.dataset.filtro === filtro)); b.classList.toggle('on', b.dataset.filtro === filtro); });
  const todos = donde === 'pc' ? enPC : local.lista();
  const lista = todos.filter((a) => filtro === 'todo' || a.tipo === filtro);
  const ul = $('#lista-archivos');
  const vacioTxt = ul.dataset.error && donde === 'pc' ? ul.dataset.error : donde === 'pc' ? 'Nada por acá.' : 'Todavía no hay nada en el celular.';
  ul.replaceChildren(...(lista.length ? lista.map((a) => filaArchivo(a, donde === 'celular')) : [vacio(vacioTxt)]));
  if (donde === 'celular') $('#espacio').textContent = `Ocupa ${tam(local.lista().reduce((n, a) => n + (a.bytes || 0), 0)) || '0 KB'}.`;
  else $('#espacio').textContent = '';
}

// La hoja de un archivo: verlo o escucharlo y qué hacer con él.
const hoja = $('#hoja-archivo');
let abierto = null; // { a, donde, url }
// En la app de Android, un video de la PC se trae entero antes de reproducirlo: el reproductor del WebView no sabe
// pedirlo de a pedazos a través de la app (se trababa). Con el progreso a la vista.
async function traerParaVer(a, reproductor, boton) {
  boton.disabled = true;
  try {
    const r = await fetch(medio(a.ver), { cache: 'no-store' });
    if (!r.ok) throw new Error('No pude traerlo de la PC.');
    const total = Number(r.headers.get('Content-Length')) || a.bytes || 0;
    const lector = r.body.getReader(); const partes = []; let n = 0;
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      partes.push(value); n += value.length;
      boton.textContent = total ? `Trayendo… ${Math.min(99, Math.round((n / total) * 100))} %` : 'Trayendo…';
    }
    const url = URL.createObjectURL(new Blob(partes, { type: a.tipo === 'audio' ? 'audio/mpeg' : 'video/mp4' }));
    if (!abierto || abierto.a !== a) { URL.revokeObjectURL(url); return; }
    abierto.url = url;
    reproductor.src = url;
    boton.remove();
    reproductor.play().catch(() => {});
    if (abierto.alCargar) abierto.alCargar();
  } catch (e) { boton.disabled = false; boton.textContent = 'Reproducir'; aviso(e.message, { tipo: 'mal' }); }
}
async function abrirArchivo(a, enCel = donde === 'celular') {
  let src = medio(a.ver);
  if (enCel) { try { src = await local.src(a.id); } catch (e) { aviso(e.message, { tipo: 'mal' }); return; } }
  const traer = NATIVO && !enCel; // en la app de Android, lo de la PC se trae al tocar Reproducir
  abierto = { a, enCel, url: enCel ? src : '' };
  const reproductor = a.tipo === 'audio' ? h('audio', { controls: '', ...(traer ? {} : { src }), preload: 'metadata' }) : h('video', { controls: '', playsinline: '', ...(traer ? { poster: a.miniatura ? medio(a.miniatura) : '' } : { src }), preload: 'metadata' });
  $('#ha-medio').replaceChildren(reproductor);
  if (traer) {
    const boton = h('button', { type: 'button', class: 'ha-play principal', onclick: () => traerParaVer(a, reproductor, boton) }, 'Reproducir');
    $('#ha-medio').append(boton);
  }
  $('#ha-medio').className = a.tipo === 'audio' ? 'audio' : '';
  $('#ha-principales').hidden = false;
  $('#ha-nombre').textContent = sinExt(a.nombre);
  $('#ha-datos').textContent = [TIPO[a.tipo], enCel ? 'En el celular' : a.carpeta || 'En la PC', tam(a.bytes)].filter(Boolean).join(' · ');
  $('#ha-progreso').hidden = true;
  if (!$('#ha-para').value && estado && estado.enviarA) $('#ha-para').value = estado.enviarA;
  const wa = ['whatsapp', 'WhatsApp', () => { $('#ha-wa').hidden = !$('#ha-wa').hidden; if (!$('#ha-wa').hidden) $('#ha-para').focus(); }];
  if (enCel) accionesHoja([['compartir', 'Compartir', compartir], ['bajar', 'Descargas', exportar], ['subir', 'A la PC', pasarAPC], wa, ...(MEDIOS && a.tipo !== 'audio' ? [['clip', 'Editar', () => editarEnCelular()]] : [])], [['cerrar', 'Borrar del celular', borrarLocal, 'peligro']]);
  else accionesHoja([['bajar', 'Al celular', pasarAlCelular], ['compartir', 'Compartir', compartir], wa, ...(a.tipo === 'clip' ? [['clip', 'Editar', () => abrirRecorte()]] : [])], a.tipo === 'clip' ? [['editar', 'Cambiar el nombre', () => renombrarClip()]] : []);
  hoja.showModal();
}
// Arriba, las acciones de siempre con ícono; abajo, las otras en lista (las que borran, en rojo y al final).
function accionesHoja(principales, secundarias) {
  $('#ha-wa').hidden = true;
  $('#ha-principales').replaceChildren(...principales.map(([ic, t, fn]) => h('button', { type: 'button', class: 'acc', onclick: (ev) => fn(ev.currentTarget) }, h('span', { class: 'acc-ic', html: svg(ic, 22) }), h('span', {}, t))));
  $('#ha-acciones').replaceChildren(...secundarias.map(([ic, t, fn, clase]) => h('button', { type: 'button', class: clase || '', onclick: (ev) => fn(ev.currentTarget) }, h('span', { class: 'acc-mini', html: svg(ic, 18) }), t)));
  $('#ha-acciones').hidden = !secundarias.length;
}
// Controles para editar un video que se está viendo en la hoja: desde y hasta, formato (original, vertical 9:16 o
// cuadrado, con el encuadre de izquierda a derecha) y velocidad. Los usan el editor de la PC y el del celular.
function controlesVideo(v, dur) {
  const r = { desde: 0, hasta: dur, formato: 'original', encuadre: 0.5, velocidad: 1 };
  const etiqueta = h('p', { class: 'tenue rc-texto' });
  const pintarTexto = () => { const largo = (r.hasta - r.desde) / r.velocidad; etiqueta.textContent = `Desde ${tiempo(r.desde)} hasta ${tiempo(r.hasta)} · queda de ${largo.toFixed(1).replace('.', ',')} s`; };
  const barra = (k, nombre) => {
    const i = h('input', { type: 'range', min: '0', max: String(dur), step: '0.1', value: String(r[k]), 'aria-label': nombre });
    i.addEventListener('input', () => {
      r[k] = Number(i.value);
      if (r.desde > r.hasta - 0.5) { if (k === 'desde') r.desde = Math.max(0, r.hasta - 0.5); else r.hasta = Math.min(dur, r.desde + 0.5); i.value = String(r[k]); }
      v.currentTime = r[k]; pintarTexto();
    });
    return h('label', { class: 'rc-barra' }, h('span', {}, nombre), i);
  };
  const encuadreBarra = h('input', { type: 'range', min: '0', max: '1', step: '0.01', value: '0.5', 'aria-label': 'Encuadre' });
  const encuadre = h('label', { class: 'rc-barra', hidden: true }, h('span', {}, 'Encuadre'), encuadreBarra);
  // Vista previa del formato: el mismo video recortado con CSS (lo de verdad lo hace quien edita).
  const pintarFormato = () => {
    const recorta = r.formato !== 'original';
    v.style.aspectRatio = r.formato === 'vertical' ? '9 / 16' : r.formato === 'cuadrado' ? '1 / 1' : '';
    v.style.objectFit = recorta ? 'cover' : ''; v.style.objectPosition = recorta ? `${Math.round(r.encuadre * 100)}% 50%` : '';
    v.style.maxHeight = recorta ? '46vh' : ''; v.style.width = recorta ? 'auto' : ''; v.style.margin = recorta ? '0 auto' : '';
    encuadre.hidden = !recorta;
  };
  encuadreBarra.addEventListener('input', () => { r.encuadre = Number(encuadreBarra.value); pintarFormato(); });
  const opciones = (lista, k, alCambiar) => {
    const caja = h('div', { class: 'segmentado', role: 'radiogroup' });
    const marcar = () => caja.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === String(r[k]))));
    caja.append(...lista.map(([val, t]) => h('button', { type: 'button', role: 'radio', 'data-v': String(val), onclick: () => { r[k] = val; marcar(); alCambiar(); } }, t)));
    marcar(); return caja;
  };
  const probar = () => { v.playbackRate = r.velocidad; v.currentTime = r.desde; v.play().catch(() => {}); const corte = () => { if (v.currentTime >= r.hasta) { v.pause(); v.removeEventListener('timeupdate', corte); } }; v.addEventListener('timeupdate', corte); };
  pintarTexto();
  return {
    r,
    edicion: () => ({ formato: r.formato, encuadre: r.encuadre, velocidad: r.velocidad }),
    nodos: [barra('desde', 'Desde'), barra('hasta', 'Hasta'), etiqueta,
      h('span', { class: 'rc-et' }, 'Formato'), opciones([['original', 'Original'], ['vertical', '9:16'], ['cuadrado', '1:1']], 'formato', pintarFormato), encuadre,
      h('span', { class: 'rc-et' }, 'Velocidad'), opciones([[0.5, '0,5×'], [1, '1×'], [1.5, '1,5×'], [2, '2×']], 'velocidad', () => { v.playbackRate = r.velocidad; pintarTexto(); }),
      h('div', { class: 'fila' }, h('button', { type: 'button', onclick: probar }, 'Ver cómo queda'))],
  };
}
// Espera a que el video de la hoja tenga duración y llama a fn(v, duración).
function conVideoListo(fn) {
  const v = $('#ha-medio video');
  if (!v) return;
  if (!v.src) { // lo de la PC primero hay que traerlo para verlo
    abierto.alCargar = () => { abierto.alCargar = null; conVideoListo(fn); };
    const b = $('#ha-medio .ha-play'); if (b) b.click();
    return;
  }
  if (!isFinite(v.duration) || !v.duration) { v.addEventListener('loadedmetadata', () => conVideoListo(fn), { once: true }); return; }
  fn(v, v.duration);
}
// Editar un clip de la PC (lo hace la PC con ffmpeg). Se guarda como clip nuevo, reemplaza el original
// (que va a la Papelera de la PC) o se manda por WhatsApp sin guardar nada.
function abrirRecorte() {
  const a = abierto && abierto.a; if (!a) return;
  conVideoListo((v, dur) => {
    const c = controlesVideo(v, dur); const r = c.r;
    const guardar = async (b, reemplazar) => {
      if (reemplazar && !confirm('¿Reemplazar el clip original por esta versión? El original va a la Papelera de la PC.')) return;
      await trabajando(b, async () => {
        const res = await api('/api/archivos/recortar', { metodo: 'POST', cuerpo: { id: a.id, desde: r.desde, hasta: r.hasta, reemplazar, edicion: c.edicion() }, espera: 300000 });
        aviso(res.texto || 'Listo: quedó en la PC.', { tipo: 'bien', ms: 6000 });
        cerrarHoja(); cargarArchivos();
      });
    };
    const para = entrada(guardado.leer('wa.para', '') || (estado && estado.enviarA) || '', { placeholder: 'Contacto o grupo', list: 'contactos', maxlength: '80', 'aria-label': 'A quién mandarle el recorte' });
    const mandar = async (b) => {
      const cto = para.value.trim(); if (!cto) { para.focus(); aviso('¿A quién se lo mando?'); return; }
      guardado.escribir('wa.para', cto);
      await trabajando(b, async () => {
        const res = await api('/api/archivos/recortar', { metodo: 'POST', cuerpo: { id: a.id, desde: r.desde, hasta: r.hasta, edicion: c.edicion(), contacto: cto }, espera: 300000 });
        aviso(res.texto || `Listo: se lo mandé a ${cto}.`, { tipo: 'bien', ms: 6000 });
      });
    };
    $('#ha-principales').replaceChildren(); $('#ha-acciones').hidden = false;
    $('#ha-acciones').replaceChildren(h('div', { class: 'recorte' }, ...c.nodos,
      h('div', { class: 'fila' }, h('button', { type: 'button', class: 'principal', onclick: (ev) => guardar(ev.currentTarget, false) }, 'Guardar como clip nuevo'), h('button', { type: 'button', onclick: (ev) => guardar(ev.currentTarget, true) }, 'Reemplazar el original')),
      h('span', { class: 'rc-et' }, 'Mandar este recorte por WhatsApp (no se guarda)'),
      h('div', { class: 'fila rc-mandar' }, para, h('button', { type: 'button', onclick: (ev) => mandar(ev.currentTarget) }, 'Mandar'))));
  });
}
// Editar un video en el propio celular, sin la PC (Android lo procesa). Sirve para lo guardado en la app
// y para cualquier video del teléfono (galería, WhatsApp, Descargas). El resultado queda en "Este celular".
const MEDIOS = NATIVO ? (CAP.registerPlugin ? CAP.registerPlugin('JarvisMedios') : (CAP.Plugins || {}).JarvisMedios) : null;
function editarEnCelular({ externo = null } = {}) {
  const a = abierto && abierto.a;
  if (!MEDIOS) { aviso('Editar en el celular anda en la app de Android.', { tipo: 'mal' }); return; }
  conVideoListo((v, dur) => {
    const c = controlesVideo(v, dur); const r = c.r;
    const sinAudio = casilla(false, 'Sin sonido');
    const guardar = async (b, reemplazar) => {
      if (reemplazar && !confirm('¿Reemplazar el video guardado en el celular por esta versión?')) return;
      await trabajando(b, async () => {
        let origen = externo ? externo.uri : '';
        let tempOrigen = '';
        if (!externo) { const x = await aAndroid(await local.blob(a.id), a.nombre, 'temp'); tempOrigen = x.temp; origen = `temp:${x.temp}`; }
        const id = Date.now().toString(36);
        const oyente = await MEDIOS.addListener('videoProgreso', (d) => { if (d.id === id) progreso(Math.min(0.95, (Number(d.pct) || 0) / 100)); }).catch(() => null);
        try {
          const res = await MEDIOS.editarVideo({ id, origen, desde: r.desde, hasta: r.hasta, ...c.edicion(), sinAudio: sinAudio.c.checked });
          const base = sinExt(externo ? externo.nombre : a.nombre);
          const item = await local.guardarDesde(`/trabajo/${encodeURIComponent(res.temp)}`, { nombre: `${base} (editado).mp4`, tipo: 'video', bytes: res.bytes });
          MEDIOS.borrarTemp({ nombre: res.temp }).catch(() => {});
          if (reemplazar && a) { await local.borrar(a.id); const l = local.lista(); const k = l.findIndex((x) => x.id === item.id); if (k >= 0) { l[k].nombre = a.nombre; local.escribir(l); } }
          aviso(reemplazar ? 'Listo: el video quedó editado.' : `Listo: el video editado está en ${dondeQuedo(local.lista()[0])}.`, { tipo: 'bien', ms: 6000, accion: { texto: 'Ver', hacer: () => irAUbicacion('celular') } });
          cerrarHoja(); if (hojaActual === 'archivos') pintarArchivos();
        } finally {
          if (oyente && oyente.remove) oyente.remove();
          if (tempOrigen) MEDIOS.borrarTemp({ nombre: tempOrigen }).catch(() => {});
        }
      });
    };
    $('#ha-principales').replaceChildren(); $('#ha-acciones').hidden = false;
    $('#ha-acciones').replaceChildren(h('div', { class: 'recorte' }, ...c.nodos, sinAudio.nodo,
      h('p', { class: 'tenue' }, 'Lo hace el celular, sin la PC. Un video largo puede tardar un rato.'),
      h('div', { class: 'fila' }, h('button', { type: 'button', class: 'principal', onclick: (ev) => guardar(ev.currentTarget, false) }, 'Guardar como video nuevo'),
        a && !externo ? h('button', { type: 'button', onclick: (ev) => guardar(ev.currentTarget, true) }, 'Reemplazar') : null)));
  });
}
// Elegir un video del teléfono (galería, WhatsApp…) para editarlo acá.
async function editarVideoDelTelefono() {
  if (!MEDIOS) { aviso('Esto anda en la app de Android.', { tipo: 'mal' }); return; }
  let x;
  try { x = await MEDIOS.elegirVideo(); } catch (e) { if (!/CANCEL|No elegiste/i.test(`${e.code} ${e.message}`)) aviso(e.message, { tipo: 'mal' }); return; }
  const src = CAP.convertFileSrc ? CAP.convertFileSrc(x.uri) : x.uri;
  abierto = { a: null, enCel: true, url: '' };
  $('#ha-medio').replaceChildren(h('video', { controls: '', playsinline: '', src, preload: 'metadata' }));
  $('#ha-medio').className = '';
  $('#ha-nombre').textContent = sinExt(x.nombre);
  $('#ha-datos').textContent = ['Video del teléfono', tam(x.bytes)].filter(Boolean).join(' · ');
  $('#ha-progreso').hidden = true;
  $('#ha-principales').replaceChildren();
  hoja.showModal();
  editarEnCelular({ externo: x });
}
// Cambiar el nombre de un clip de la PC.
function renombrarClip() {
  const a = abierto && abierto.a; if (!a) return;
  const campo = entrada(sinExt(a.nombre), { maxlength: '120', 'aria-label': 'Nombre nuevo del clip' });
  const guardar = async (b) => {
    const n = campo.value.trim(); if (!n) { campo.focus(); return; }
    await trabajando(b, async () => {
      const res = await api('/api/archivos/renombrar', { metodo: 'POST', cuerpo: { id: a.id, nombre: n } });
      aviso(res.texto || 'Listo.', { tipo: 'bien' }); cerrarHoja(); cargarArchivos();
    });
  };
  campo.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); guardar(); } });
  $('#ha-acciones').hidden = false;
  $('#ha-acciones').replaceChildren(h('div', { class: 'recorte' }, h('span', { class: 'rc-et' }, 'Nombre'), campo,
    h('div', { class: 'fila' }, h('button', { type: 'button', class: 'principal', onclick: (ev) => guardar(ev.currentTarget) }, 'Guardar el nombre'))));
  setTimeout(() => { campo.focus(); campo.select(); }, 60);
}
const tiempo = (s) => { const m = Math.floor(s / 60); const x = s - m * 60; return `${m}:${x < 10 ? '0' : ''}${x.toFixed(1).replace('.', ',')}`; };
function cerrarHoja() { hoja.close(); }
hoja.addEventListener('close', () => {
  const m = $('#ha-medio').firstChild; if (m && m.pause) { m.pause(); m.removeAttribute('style'); m.playbackRate = 1; m.removeAttribute('src'); m.load && m.load(); }
  if (abierto && abierto.url) URL.revokeObjectURL(abierto.url);
  abierto = null;
});
hoja.addEventListener('click', (e) => { if (e.target === hoja) cerrarHoja(); });
const progreso = (f) => { const p = $('#ha-progreso'); p.hidden = f === null; if (f !== null) p.firstChild.style.width = `${Math.round(f * 100)}%`; };
async function trabajando(boton, fn) {
  const botones = hoja.querySelectorAll('button');
  botones.forEach((b) => { b.disabled = true; });
  fase('pensando');
  try { await fn(); fase('ok', 1400); return true; }
  catch (e) { fase('error', 1800); aviso(e instanceof SinPC ? 'Tu PC no responde.' : e.message, { tipo: 'mal', ms: 7000 }); return false; }
  finally { botones.forEach((b) => { b.disabled = false; }); progreso(null); }
}
// Mandar por WhatsApp desde la PC: lo de la PC sale directo; lo del celular primero se sube.
$('#ha-mandar').addEventListener('click', (ev) => {
  const para = $('#ha-para').value.trim();
  if (!para) { aviso('Escribí a quién mandárselo.', { tipo: 'mal' }); $('#ha-para').focus(); return; }
  const { a, enCel } = abierto;
  trabajando(ev.currentTarget, async () => {
    const r = enCel ? await subir(a, { destino: 'enviar', contacto: para }) : await api('/api/archivos/enviar', { metodo: 'POST', cuerpo: { id: a.id, contacto: para }, espera: 600000 });
    aviso(r.texto || `Listo, se lo mandé a ${para}.`, { tipo: 'bien', ms: 5000 });
  });
});
// Subir con progreso (fetch todavía no lo informa al subir).
function subir(a, { destino, contacto = '' }) {
  return local.blob(a.id).then((blob) => new Promise((ok, mal) => {
    const x = new XMLHttpRequest();
    x.open('POST', u(`/api/subir?destino=${destino}&nombre=${encodeURIComponent(a.nombre)}&contacto=${encodeURIComponent(contacto)}`));
    x.setRequestHeader('Authorization', `Bearer ${guardado.token}`);
    x.upload.onprogress = (e) => { if (e.lengthComputable) progreso(e.loaded / e.total); };
    x.onload = () => { let d = {}; try { d = JSON.parse(x.responseText); } catch {} if (x.status >= 200 && x.status < 300) ok(d); else mal(new Error(d.error || `Error ${x.status}`)); };
    x.onerror = () => mal(new SinPC('Tu PC no responde.'));
    x.send(blob);
  }));
}
async function pasarAlCelular() {
  const { a } = abierto;
  await trabajando(null, async () => {
    await local.guardarDesde(a.ver, { nombre: a.nombre, tipo: a.tipo, bytes: a.bytes }, (f) => progreso(f));
    aviso(`Listo: quedó en ${dondeQuedo(local.lista()[0])}.`, { tipo: 'bien' });
  });
}
async function pasarAPC() {
  await trabajando(null, async () => { const r = await subir(abierto.a, { destino: 'pc' }); aviso(r.texto, { tipo: 'bien', ms: 6000 }); });
}
async function compartir() {
  const { a, enCel } = abierto;
  await trabajando(null, async () => {
    let blob;
    if (enCel) blob = await local.blob(a.id);
    else {
      const r = await fetch(medio(a.ver)); if (!r.ok) throw new Error('No pude traerlo de la PC.');
      blob = await r.blob();
    }
    if (NATIVO) { await aAndroid(blob, a.nombre, 'compartir'); return; }
    const archivo = new File([blob], a.nombre, { type: blob.type || 'application/octet-stream' });
    if (!navigator.canShare || !navigator.canShare({ files: [archivo] })) throw new Error('Este navegador no deja compartir archivos. Guardalo en Descargas y compartilo desde la galería.');
    try { await navigator.share({ files: [archivo], title: sinExt(a.nombre) }); }
    catch (e) { if (e.name !== 'AbortError') throw e; }
  });
}
// Pasarle un archivo a Android (Descargas o el menú Compartir), de a 2 MB para no llenar la memoria.
async function aAndroid(blob, nombre, destino) {
  const { id } = await nativo.archivoAbrir({ nombre, mime: blob.type || 'application/octet-stream', destino });
  const PARTE = 2 * 1024 * 1024;
  try {
    for (let i = 0; i < blob.size; i += PARTE) {
      const datos = await new Promise((ok, mal) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1] || ''); fr.onerror = () => mal(fr.error); fr.readAsDataURL(blob.slice(i, i + PARTE)); });
      await nativo.archivoEscribir({ id, datos });
      if (blob.size > PARTE * 2) progreso(Math.min(1, (i + PARTE) / blob.size));
    }
    const r = await nativo.archivoCerrar({ id });
    progreso(null);
    return r;
  } catch (e) { await nativo.archivoCancelar({ id }).catch(() => {}); progreso(null); throw e; }
}
async function exportar() {
  if (abierto.a.uri) { aviso(`Ya está en el celular: ${String(abierto.a.donde || 'Jarvis').replace('Pictures', 'Imágenes').replace('Music', 'Música').replace('Download', 'Descargas')}.`, { tipo: 'bien', ms: 5000 }); return; }
  const blob = await local.blob(abierto.a.id);
  if (NATIVO) {
    await trabajando(null, async () => { const r = await aAndroid(blob, abierto.a.nombre, destinoCelu()); aviso(`Listo: quedó en ${textoDonde(r && r.donde)}.`, { tipo: 'bien', ms: 5000 }); });
    return;
  }
  const u = URL.createObjectURL(blob);
  const link = h('a', { href: u, download: abierto.a.nombre });
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
  aviso('Listo: lo vas a ver en la carpeta Descargas del celular.', { tipo: 'bien', ms: 5000 });
}
async function borrarLocal() {
  const { a } = abierto;
  if (!confirm(`¿Borrar "${sinExt(a.nombre)}" de este celular? La copia de la PC (si hay) no se toca.`)) return;
  await local.borrar(a.id);
  cerrarHoja(); pintarArchivos();
  aviso('Listo, lo borré del celular.', { tipo: 'bien' });
}

// ---------- Música ----------


// ---------- Navegación ----------
const HOJAS = ['inicio', 'charla', 'pc', 'archivos', 'mas', 'agenda', 'rutinas', 'historial', 'ajustes', 'control'];
let hojaActual = 'inicio';
function irA(hoja) {
  if (hoja === 'notas' || hoja === 'calendario') { agVista = hoja === 'notas' ? 'notas' : 'hoy'; hoja = 'agenda'; }
  if (!HOJAS.includes(hoja)) hoja = 'inicio';
  if (hoja !== 'inicio' && editando) terminarEdicion();
  for (const x of HOJAS) $(`#s-${x}`).hidden = x !== hoja;
  const enNav = SUBHOJAS.includes(hoja) ? 'mas' : hoja === 'control' ? 'pc' : hoja; // Agenda, Rutinas… viven adentro de "Más"
  document.querySelectorAll('#abajo button').forEach((b) => { if (b.dataset.hoja === enNav) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  guardado.escribir('hoja', hoja);
  hojaActual = hoja;
  if (hoja === 'archivos') cargarArchivos();
  if (hoja === 'charla') $('#mensajes').scrollTop = 1e9;
  if (hoja === 'inicio') { pintarInicio(); cargarInicio(); }
  if (hoja === 'pc') { pintarPC(); refrescar({ silencioso: true }); }
  if (hoja === 'agenda') pintarAgenda(true);
  if (hoja === 'rutinas') { pintarRutinas(); if (!soloCelu()) { cargarRutinas(); opciones(); } }
  if (hoja === 'historial') { pintarHistorial(); cargarHistorial(); }
  if (hoja === 'ajustes') pintarAjustes();
  if (hoja === 'control') prepararControl();
  $(`#s-${hoja}`).scrollTop = 0;
}
document.querySelectorAll('#abajo button').forEach((b) => { b.querySelector('.i').innerHTML = svg(b.querySelector('.i').dataset.i); b.addEventListener('click', () => { if (b.dataset.hoja === 'archivos' && hojaActual === 'archivos' && donde !== 'raiz') irAUbicacion('raiz'); else irA(b.dataset.hoja); }); });
$('#enviar').innerHTML = svg('enviar');
$('#adjuntar').innerHTML = svg('adjuntar', 22);
$('#adjuntar').addEventListener('click', () => menuAdjuntar());
$('#quien').addEventListener('click', () => { if (guardado.token) irA('pc'); });
async function desvincular() {
  if (!confirm('¿Desvincular este celular? Vas a necesitar un código nuevo de la PC.')) return;
  try { await api('/api/desvincular', { metodo: 'POST' }); } catch {}
  guardado.token = ''; charla = []; guardado.escribir('charla', []);
  if (NATIVO) guardado.escribir('pc', null);
  // Lo que se copió de la PC se queda: el celular puede seguir solo con esas claves.
  const copiadas = guardado.leer('ia.proveedores', []) || [];
  if (NATIVO && copiadas.length) {
    const propias = guardado.leer('ia.propias', []) || [];
    guardado.escribir('ia.propias', [...propias, ...copiadas.filter((c) => !propias.some((x) => x.id === c.id))]);
    guardado.escribir('ia.proveedores', []);
    if (confirm('Listo, quedó desvinculado. ¿Seguís usando Jarvis solo en el celular, con las claves que copiaste de la PC?')) { guardado.escribir('solo', true); mostrarApp(); arrancarSolo(); return; }
  }
  mostrarVincular('Listo, este celular quedó desvinculado.');
}
// Subir archivos del celular a una carpeta de la PC desde el "+" de la Charla.
$('#chat-archivo').addEventListener('change', async (e) => {
  const archivos = [...e.target.files]; e.target.value = '';
  if (!archivos.length) return;
  let carpetas = [];
  try { carpetas = (await api('/api/pc-archivos')).carpetas || []; } catch (er) { aviso(errorDe(er), { tipo: 'mal' }); return; }
  if (!carpetas.length) { aviso('No hay carpetas de la PC compartidas con el celular.', { tipo: 'mal' }); return; }
  const destino = elegirDe(guardado.leer('compartir.destino', carpetas[0].id), carpetas.map((c) => ({ valor: c.id, nombre: c.nombre })));
  editor(archivos.length === 1 ? archivos[0].name : `${archivos.length} archivos`, [campoEd('A qué carpeta', destino)], [
    { texto: 'Subir', clase: 'principal', hacer: async () => {
      guardado.escribir('compartir.destino', destino.value);
      for (const [i, a] of archivos.entries()) await subirAPC(a, destino.value, '', (f) => aviso(`Subiendo${archivos.length > 1 ? ` ${i + 1} de ${archivos.length}` : ''}: ${Math.round(f * 100)} %`, { ms: 0 }));
      aviso(archivos.length === 1 ? 'Listo, quedó en la PC.' : `Listo, ${archivos.length} archivos en la PC.`, { tipo: 'bien' });
    } },
    { texto: 'Cancelar', clase: 'texto', hacer: () => true },
  ]);
});

// ---------- Vincular ----------
// Primera vez en la app de Android: ¿tenés Jarvis en la PC (vincular y copiar todo) o empezás de cero?
function mostrarBienvenida() {
  $('#app').hidden = true; $('#abajo').hidden = true; $('#inicial').hidden = true; $('#vincular').hidden = true;
  $('#bienvenida').hidden = false;
  $('#pc').textContent = 'Jarvis'; $('#estado-pc').textContent = 'Bienvenido';
  fase('reposo');
}
function mostrarVincular(mensaje = '', { volver = false, limpiar = true } = {}) {
  $('#app').hidden = true; $('#abajo').hidden = true; $('#inicial').hidden = true; $('#bienvenida').hidden = true;
  $('#vincular').hidden = false;
  $('#usar-solo').hidden = !NATIVO || volver;
  $('#volver-solo').hidden = !volver;
  $('#pc').textContent = 'Jarvis';
  $('#estado-pc').textContent = 'Sin vincular';
  $('#error-vincular').textContent = mensaje;
  campoCodigo.value = '';
  if (limpiar) aviso('');
  clearInterval(relojEstado);
  fase('reposo');
  if (NATIVO) { $('#elegir-pc').hidden = false; $('#vincular-texto').textContent = 'En la misma Wi-Fi que la PC: Jarvis → Ajustes → Celular → Vincular un celular. Escribí acá el código.'; buscarParaVincular(); }
}
function mostrarApp() {
  setTimeout(pintarMas, 0);
  $('#vincular').hidden = true; $('#bienvenida').hidden = true; $('#inicial').hidden = true;
  $('#app').hidden = false; $('#abajo').hidden = false;
  pintarCharla();
  irA('inicio'); // siempre arranca en Inicio (y "atrás" vuelve acá)
}
const campoCodigo = $('#codigo');
$('#usar-solo').addEventListener('click', () => configurarSolo());
$('#bv-pc').addEventListener('click', () => { mostrarVincular('', { limpiar: false }); $('#volver-solo').hidden = true; $('#usar-solo').hidden = false; });
$('#bv-cero').addEventListener('click', () => { $('#bienvenida').hidden = true; configurarSolo(); });
$('#volver-solo').addEventListener('click', () => { mostrarApp(); arrancarSolo(); });
campoCodigo.addEventListener('input', () => { const d = campoCodigo.value.replace(/\D/g, '').slice(0, 6); campoCodigo.value = d.length > 3 ? `${d.slice(0, 3)} ${d.slice(3)}` : d; });
// En la app de Android: elegir la PC (se busca sola en la Wi-Fi, o se escribe su dirección).
let pcsHalladas = [];
let pcVincular = null;
function pintarPCs() {
  const lista = $('#lista-pcs');
  lista.replaceChildren(...pcsHalladas.map((pc) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(!!pcVincular && pcVincular.base === pc.base), class: pcVincular && pcVincular.base === pc.base ? 'on' : '',
    onclick: () => { pcVincular = pc; $('#ip-pc').value = ''; pintarPCs(); campoCodigo.focus(); } }, h('b', {}, pc.nombre), h('span', {}, pc.ip))));
}
async function buscarParaVincular() {
  if (!NATIVO) return;
  const b = $('#buscar-pcs'); b.disabled = true;
  $('#buscando-pcs').textContent = 'Buscando tu PC en la Wi-Fi…';
  pcsHalladas = []; pintarPCs();
  const halladas = await buscarPCs({ alEncontrar: (pc) => { pcsHalladas.push(pc); if (!pcVincular && pcsHalladas.length === 1) pcVincular = pc; pintarPCs(); } });
  $('#buscando-pcs').textContent = halladas.length ? (halladas.length === 1 ? '' : 'Elegí tu PC.')
    : 'No encontré tu PC en esta Wi-Fi. Fijate que Jarvis esté abierto en la PC (y, si Windows pregunta, tocá "Permitir").';
  b.disabled = false;
}
async function pcParaVincular() {
  const escrita = $('#ip-pc').value.trim();
  if (escrita) {
    const m = /^(\d{1,3}(?:\.\d{1,3}){3})(?::(\d{2,5}))?$/.exec(escrita);
    if (!m) throw new Error('Escribí la dirección como aparece en la PC, por ejemplo 192.168.0.10.');
    const base = `http://${m[1]}:${m[2] || PUERTO_CASA}`;
    const d = await api('/api/hola', { base, espera: 4000 });
    if (!d.jarvis || !d.pc) throw new SinPC('No es Jarvis.');
    return { base, id: d.pc.id, nombre: d.pc.nombre || m[1], ip: m[1] };
  }
  if (!pcVincular) throw new Error(pcsHalladas.length ? 'Elegí tu PC.' : 'Todavía no encontré tu PC. Tocá "Buscar de nuevo" o escribí su dirección.');
  return pcVincular;
}
$('#form-vincular').addEventListener('submit', async (e) => {
  e.preventDefault();
  const codigo = campoCodigo.value.replace(/\D/g, '');
  if (codigo.length !== 6) { $('#error-vincular').textContent = 'El código tiene 6 cifras.'; return; }
  const b = e.submitter || $('#form-vincular button'); b.disabled = true; fase('pensando');
  try {
    const pc = NATIVO ? await pcParaVincular() : null;
    const r = await api('/api/vincular', { metodo: 'POST', base: pc ? pc.base : undefined, cuerpo: { codigo, nombre: $('#nombre-cel').value.trim() || nombrePorDefecto() } });
    if (pc) guardado.escribir('pc', pc);
    guardado.token = r.token;
    guardado.escribir('ia.cuando', 0); guardado.escribir('copiarAvisar', true); guardado.escribir('solo', false); // copiar todo de la PC al toque
    if (!NATIVO) history.replaceState(null, '', '/');
    fase('ok', 1400);
    mostrarApp();
    aviso(`Listo, "${r.nombre}" quedó vinculado.`, { tipo: 'bien' });
    if (NATIVO) { nativo.pedirPermisoAvisos().catch(() => {}); ultimaSincro = 0; }
    refrescar();
    seguir();
  } catch (x) {
    fase('error', 1800);
    $('#error-vincular').textContent = x instanceof SinPC ? 'No llego a tu PC. ¿Jarvis está abierto y estás en la misma Wi-Fi?' : x.message;
  } finally { b.disabled = false; }
});
function nombrePorDefecto() {
  const m = /Android[^;]*;\s*([^;)]+?)(?:\s+Build|\))/.exec(navigator.userAgent);
  return m && !/^K$/.test(m[1].trim()) ? m[1].trim().slice(0, 40) : 'Mi celular';
}

// ---------- Acciones: lo que se puede poner en un widget de atajos (o en un botón suelto) ----------
// id → [ícono, nombre, qué hace]. Las rutinas, modos y frases se suman solos con "r:", "m:" y "f:".
const ACCIONES = {
  escritorio: ['tele', 'Escritorio', () => abrirEscritorio()],
  mouse: ['mouse', 'Mouse', () => irA('control')],
  camara: ['camara', 'Cámara', () => abrirCamara()],
  clip: ['clip', 'Guardar clip', (b) => accionClip('guardar', b)],
  captura: ['camara', 'Captura', (b) => accionClip('captura', b)],
  descargar: ['bajar', 'Descargar', () => abrirDescargar()],
  whatsapp: ['whatsapp', 'WhatsApp', () => editarWhatsApp()],
  subir: ['subir', 'Subir a la PC', () => $('#chat-archivo').click()],
  archivos: ['carpeta', 'Archivos', () => irAUbicacion('carpetas')],
  nota: ['nota', 'Nota', () => irA('notas')],
  recordatorio: ['alarma', 'Recordatorio', () => nuevoRecordatorio()],
  agenda: ['calendario', 'Agenda', () => irA('agenda')],
  silenciar: ['parlante', 'Silenciar', (b) => accion({ tipo: 'volumen', mudo: true }, b)],
  pausa: ['pausa', 'Pausa / play', (b) => accion({ tipo: 'musica', accion: 'alternar' }, b)],
  bloquear: ['candado', 'Bloquear', () => remoto({ tipo: 'bloquear' }, { avisar: true })],
  suspender: ['suspender', 'Suspender', () => confirmarEnergia('suspender')],
  apagar: ['apagar', 'Apagar', () => confirmarEnergia('apagar')],
  prender: ['apagar', 'Prender', (b) => prenderPC(b)],
};
const ATAJOS_DE_SIEMPRE = ['escritorio', 'mouse', 'clip', 'descargar', 'whatsapp', 'bloquear'];
function accionDe(id) {
  const e = estado || {};
  if (ACCIONES[id]) return ACCIONES[id];
  if (id.startsWith('rc:')) { const r = rutinasCelu().find((x) => x.id === id.slice(3)); return r ? [r.icono || 'celu', r.nombre, (b) => correrRutinaCelu(r, b)] : null; }
  if (id.startsWith('r:')) { const r = (e.rutinas || []).find((x) => x.id === id.slice(2)); return r ? [r.icono || 'rayo', primerNombre(r.nombre), (b) => accion({ tipo: 'rutina', id: r.id }, b)] : null; }
  if (id.startsWith('m:')) { const m = (e.modos || []).find((x) => x.id === id.slice(2)); return m ? ['modos', m.nombre, (b) => accion({ tipo: 'modo', modo: m.id }, b)] : null; }
  if (id.startsWith('f:')) { const t = id.slice(2); return ['charla', t.length > 14 ? `${t.slice(0, 13)}…` : t, () => decirAJarvis(t)]; }
  return null;
}
// Elegir qué atajos muestra un widget: se tocan para sumar o sacar, en el orden en que se eligen.
function elegirAtajos(w, alTerminar) {
  const e = estado || {};
  w.items = Array.isArray(w.items) ? w.items : [...ATAJOS_DE_SIEMPRE];
  const MAX = 12;
  const pintar = () => {
    const op = (id, ic, nombre) => {
      const n = w.items.indexOf(id);
      return h('button', { type: 'button', class: `w-opcion${n >= 0 ? ' on' : ''}`, 'aria-pressed': String(n >= 0), onclick: () => {
        if (n >= 0) w.items.splice(n, 1); else if (w.items.length < MAX) w.items.push(id); else { aviso(`Hasta ${MAX} atajos por widget.`); return; }
        guardarWidgets(); pintarInicio(); pintar();
      } }, h('span', { class: 'w-ic', html: svg(ic, 20) }), h('span', {}, nombre), n >= 0 ? h('span', { class: 'w-orden' }, String(n + 1)) : null);
    };
    $('#hw-titulo').textContent = `Atajos (${w.items.length})`;
    $('#catalogo').replaceChildren(
      h('div', { class: 'cat-grupo' }, h('span', { class: 'wa-et' }, 'Acciones'), ...Object.entries(ACCIONES).map(([id, [ic, t]]) => op(id, ic, t))),
      (e.rutinas || []).length ? h('div', { class: 'cat-grupo' }, h('span', { class: 'wa-et' }, 'Rutinas'), ...e.rutinas.map((r) => op(`r:${r.id}`, r.icono || 'rayo', r.nombre))) : null,
      rutinasCelu().length ? h('div', { class: 'cat-grupo' }, h('span', { class: 'wa-et' }, 'Rutinas del celular'), ...rutinasCelu().map((r) => op(`rc:${r.id}`, r.icono || 'celu', r.nombre))) : null,
      (e.modos || []).length ? h('div', { class: 'cat-grupo' }, h('span', { class: 'wa-et' }, 'Modos'), ...e.modos.map((m) => op(`m:${m.id}`, 'modos', `Modo ${m.nombre.toLowerCase()}`))) : null,
      h('div', { class: 'cat-grupo' }, h('span', { class: 'wa-et' }, 'Frases'),
        ...w.items.filter((x) => x.startsWith('f:')).map((x) => op(x, 'charla', `"${x.slice(2)}"`)),
        h('button', { type: 'button', class: 'w-opcion', onclick: () => { const t = (prompt('¿Qué le dice a Jarvis este botón? (por ejemplo: "poné música")') || '').trim().slice(0, 120); if (t && !w.items.includes(`f:${t}`)) { w.items.push(`f:${t}`); guardarWidgets(); pintarInicio(); pintar(); } } }, h('span', { class: 'w-ic', html: svg('mas', 20) }), h('span', {}, 'Una frase para Jarvis'))),
      h('button', { type: 'button', class: 'principal ancho', onclick: () => (alTerminar ? alTerminar() : hojaW.close()) }, 'Listo'));
  };
  pintar();
  if (!hojaW.open) hojaW.showModal();
}

// ---------- Inicio: widgets (como el panel del notch de la PC, en una grilla de 2 columnas) ----------
// Cada celular tiene el suyo (se guarda en el celular). tam: 1 = media fila, 2 = fila entera. alto: 1 o 2.
const COLORES_W = ['', '#6EE787', '#FFC857', '#FF8FA3', '#C3A6FF', '#6EA8FE', '#FF9F5A', '#FFFFFF'];
// tams: anchos posibles (1 = media fila, 2 = fila entera); altos: 1 o 2 filas. grupo y detalle: para el catálogo.
const TIPOS_W = {
  estado: { nombre: 'Estado de la PC', grupo: 'PC', icono: 'pc', tams: [2], altos: [1], unico: true },
  atajos: { nombre: 'Atajos', detalle: 'Los botones que elijas: acciones, rutinas, modos o frases', grupo: 'Jarvis', icono: 'cuadricula', tams: [1, 2], altos: [1, 2] },
  accion: { nombre: 'Un atajo', detalle: 'Un solo botón, de lo que elijas', grupo: 'Jarvis', icono: 'estrella', tams: [1, 2], altos: [1, 2], datos: 'accion' },
  descargar: { nombre: 'Descargar', detalle: 'Pegar un link y bajarlo al celular o a la PC', grupo: 'Jarvis', icono: 'bajar', tams: [1, 2], altos: [1, 2], unico: true },
  whatsapp: { nombre: 'WhatsApp', detalle: 'Mandar un mensaje desde la PC', grupo: 'Jarvis', icono: 'whatsapp', tams: [1, 2], altos: [1, 2] },
  hoy: { nombre: 'Para hoy', grupo: 'Información', icono: 'calendario', tams: [2], altos: [1, 2], unico: true },
  hablar: { nombre: 'Hablale a Jarvis', detalle: 'Escribí o hablá, y la respuesta aparece ahí', grupo: 'Jarvis', icono: 'mic', tams: [2], altos: [1, 2], unico: true, opciones: ['voz'] },
  reloj: { nombre: 'Reloj', detalle: 'La hora y el día', grupo: 'Información', icono: 'reloj', tams: [1, 2], altos: [1, 2], unico: true },
  clima: { nombre: 'Clima', detalle: 'El de tu ciudad', grupo: 'Información', icono: 'sol', tams: [1, 2], altos: [1, 2], unico: true },
  agenda: { nombre: 'Próximos eventos', detalle: 'Tu calendario', grupo: 'Información', icono: 'calendario', tams: [1, 2], altos: [1, 2], unico: true },
  notas: { nombre: 'Recordatorios y notas', detalle: 'Lo que le pediste anotar', grupo: 'Información', icono: 'nota', tams: [1, 2], altos: [1, 2], unico: true },
  nota: { nombre: 'Nota rápida', detalle: 'Anotar algo de un toque', grupo: 'Jarvis', icono: 'nota', tams: [2], altos: [1], unico: true },
  camara: { nombre: 'Cámara de seguridad', detalle: 'Ver la webcam y escuchar el micrófono de la PC', grupo: 'PC', icono: 'camara', tams: [1, 2], altos: [1, 2], unico: true },
  rutinas: { nombre: 'Rutinas', detalle: 'Todas, de a un toque', grupo: 'Jarvis', icono: 'rayo', tams: [2], altos: [1, 2], unico: true },
  rutina: { nombre: 'Una rutina', detalle: 'Un botón para una rutina', grupo: 'Jarvis', icono: 'estrella', tams: [1, 2], altos: [1, 2], datos: 'rutina' },
  modos: { nombre: 'Modos', detalle: 'Cambiar el modo de Jarvis', grupo: 'Jarvis', icono: 'modos', tams: [2], altos: [1], unico: true },
  modo: { nombre: 'Botón de un modo', detalle: 'Un modo de un toque', grupo: 'Jarvis', icono: 'modos', tams: [1, 2], altos: [1, 2], datos: 'modo' },
  musica: { nombre: 'Música en la PC', detalle: 'Qué suena, pausa y a qué aparato', grupo: 'PC', icono: 'musica', tams: [2], altos: [1, 2], unico: true },
  volumen: { nombre: 'Volumen de la PC', detalle: 'Subir, bajar o silenciar', grupo: 'PC', icono: 'parlante', tams: [2], altos: [1], unico: true },
  'clip-guardar': { nombre: 'Guardar clip', detalle: 'Los últimos segundos de la pantalla', grupo: 'PC', icono: 'clip', tams: [1, 2], altos: [1, 2], unico: true },
  captura: { nombre: 'Captura de pantalla', detalle: 'Una foto de la pantalla de la PC', grupo: 'PC', icono: 'camara', tams: [1, 2], altos: [1, 2], unico: true },
  pc: { nombre: 'Uso de la PC', detalle: 'Procesador, memoria y placa de video', grupo: 'PC', icono: 'pc', tams: [1, 2], altos: [1, 2], unico: true },
  prender: { nombre: 'Prender la PC', detalle: 'Prenderla, o ver que está prendida', grupo: 'PC', icono: 'apagar', tams: [1, 2], altos: [1, 2], unico: true },
  escritorio: { nombre: 'Escritorio de la PC', detalle: 'Ver la pantalla y manejarla tocando', grupo: 'PC', icono: 'tele', tams: [1, 2], altos: [1, 2], unico: true },
  mouse: { nombre: 'Mouse de la PC', detalle: 'Un touchpad en Inicio (grande) o un atajo al control', grupo: 'PC', icono: 'mouse', tams: [1, 2], altos: [1, 2], unico: true },
  carpeta: { nombre: 'Archivos de la PC', detalle: 'Las carpetas de la PC; para una carpeta fija, ⋮ → "Agregar a Inicio" adentro de ella', grupo: 'PC', icono: 'carpeta', tams: [1, 2], altos: [1, 2] },
  frase: { nombre: 'Atajo de voz', detalle: 'Un botón que le dice algo a Jarvis', grupo: 'Jarvis', icono: 'charla', tams: [1, 2], altos: [1, 2], datos: 'frase' },
};
const NOMBRE_TAM = (t, a) => (t === 2 ? (a === 2 ? 'Grande' : 'Ancho') : (a === 2 ? 'Alto' : 'Chico'));
// Inicio responde "¿qué hago ahora?": cómo está la PC, pedirle algo, atajos y lo de hoy. Lo demás se agrega con Editar.
const INICIO_DE_SIEMPRE = [
  { tipo: 'hablar', tam: 2 }, { tipo: 'atajos', tam: 2, alto: 2, items: ATAJOS_DE_SIEMPRE }, { tipo: 'hoy', tam: 2 }, { tipo: 'reloj', tam: 1 }, { tipo: 'clima', tam: 1 }, { tipo: 'musica', tam: 2 },
];
const idW = () => `w${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
function normalizarW(w) {
  const t = TIPOS_W[w && w.tipo];
  if (!t) return null;
  const tam = t.tams.includes(Number(w.tam)) ? Number(w.tam) : t.tams[t.tams.length - 1];
  const alto = (t.altos || [1]).includes(Number(w.alto)) ? Number(w.alto) : 1;
  return { ...w, id: w.id || idW(), tam, alto, color: COLORES_W.includes(w.color) ? w.color : '' };
}
let widgets = (guardado.leer('inicio', null) || INICIO_DE_SIEMPRE).map(normalizarW).filter(Boolean);
// Una sola vez: a quien ya tenía su Inicio armado se le suman los atajos nuevos de la PC (después del primero), para que no
// queden escondidos en Más. Se pueden sacar con Editar.
if (!guardado.leer('inicio.v2', false)) {
  const nuevos = ['prender', 'escritorio', 'mouse', 'carpeta'].filter((t) => !widgets.some((w) => w.tipo === t)).map((tipo) => normalizarW({ tipo, tam: 1 }));
  if (nuevos.length && guardado.leer('inicio', null)) { widgets.splice(Math.min(1, widgets.length), 0, ...nuevos); guardado.escribir('inicio', widgets); }
  guardado.escribir('inicio.v2', true);
}
// Una sola vez (1.1.14): el Inicio nuevo arriba; lo que ya cubre (prender, escritorio, mouse, clips, agenda, notas) se va.
if (!guardado.leer('inicio.v3', false)) {
  if (guardado.leer('inicio', null)) {
    const cubiertos = new Set(['estado', 'atajos', 'hoy', 'hablar', 'prender', 'escritorio', 'clip-guardar', 'captura', 'agenda', 'notas', 'pc', 'reloj', 'clima', 'musica']);
    const resto = widgets.filter((w) => !cubiertos.has(w.tipo) && !(w.tipo === 'mouse' && !(w.tam === 2 && w.alto === 2)) && !(w.tipo === 'carpeta' && !w.c));
    widgets = [...INICIO_DE_SIEMPRE.map(normalizarW), ...resto];
    guardado.escribir('inicio', widgets);
  }
  guardado.escribir('inicio.v3', true); guardado.escribir('inicio.hablar', true);
}
const guardarWidgets = () => guardado.escribir('inicio', widgets);
let datosInicio = guardado.leer('inicio.datos', { clima: null, agenda: [], notas: [] });
let pidiendoInicio = false; let ultimoInicio = 0;
async function cargarInicio(forzar) {
  if (pidiendoInicio || (!forzar && Date.now() - ultimoInicio < 60000)) return;
  if (soloCelu()) { // sin PC: el clima lo pide el celular
    pidiendoInicio = true;
    try { datosInicio = { ...datosInicio, clima: await climaInicio(), agenda: [], notas: [] }; ultimoInicio = Date.now(); guardado.escribir('inicio.datos', datosInicio); pintarInicio(); } catch {} finally { pidiendoInicio = false; }
    return;
  }
  pidiendoInicio = true;
  try {
    datosInicio = await api('/api/inicio', { espera: 15000 });
    // Si la PC no tiene ciudad pero el celular sí, el clima lo trae el celular.
    if ((!datosInicio.clima || datosInicio.clima.sinCiudad) && guardado.leer('ia.ciudad', '')) datosInicio.clima = await climaInicio();
    ultimoInicio = Date.now(); guardado.escribir('inicio.datos', datosInicio); pintarInicio();
  } catch {} finally { pidiendoInicio = false; }
}
setInterval(() => { if (!document.hidden && hojaActual === 'inicio' && (guardado.token || soloCelu())) { pintarInicio(); cargarInicio(); } }, 30000);
// Le dice algo a Jarvis como si lo escribieras en la Charla.
function decirAJarvis(texto) { irA('charla'); mandarTexto(texto); }
const hhmm = (t) => new Date(t).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function enCuanto(ev) {
  const ahora = Date.now();
  if (ev.todoElDia) return 'Todo el día';
  if (ev.inicio <= ahora) return `Ahora · hasta las ${hhmm(ev.fin)}`;
  const min = Math.round((ev.inicio - ahora) / 60000);
  if (min < 60) return `En ${Math.max(1, min)} min · ${hhmm(ev.inicio)}`;
  const manana = new Date(ahora + 86400000).toDateString() === new Date(ev.inicio).toDateString();
  return `${new Date(ev.inicio).toDateString() === new Date(ahora).toDateString() ? 'Hoy' : manana ? 'Mañana' : new Date(ev.inicio).toLocaleDateString('es-AR', { weekday: 'long' })} · ${hhmm(ev.inicio)}`;
}
const cuandoNota = (t) => { const d = new Date(t); const hoy = d.toDateString() === new Date().toDateString(); return `${hoy ? 'Hoy' : d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })} ${hhmm(t)}`; };
const ICONO_CIELO = (c, dia) => (c === 0 || c === 1 ? (dia ? 'sol' : 'luna') : c <= 3 ? 'nube' : c >= 51 && c <= 82 ? 'lluvia' : c >= 95 ? 'rayo' : 'nube');
let volumenLocal = guardado.leer('volumen', 50);

// Widget de una carpeta de la PC: con tamaño grande muestra sus archivos más nuevos (con miniatura).
const archivosW = new Map(); // clave carpeta → { t, lista }
function contenidoCarpetaW(w, boton) {
  const abrirCarpeta = () => { irACarpetas(); if (w.c) entrarPC(w.c, w.r || ''); };
  if (!w.c) return boton('carpeta', 'Archivos de la PC', () => { irACarpetas(); if (pcc.c) entrarPC(''); });
  if (!(w.tam === 2 && w.alto === 2)) return boton('carpeta', w.nombre || 'Carpeta', abrirCarpeta);
  const clave = `${w.c}|${w.r || ''}`;
  const caja = h('div', { class: 'w-carpeta' });
  const pintarCaja = () => {
    const d = archivosW.get(clave);
    const archivos = d && d.lista ? d.lista.filter((x) => !x.dir).sort((a, b) => b.fecha - a.fecha).slice(0, 6) : null;
    caja.replaceChildren(
      h('button', { type: 'button', class: 'w-carpeta-titulo', onclick: abrirCarpeta }, h('span', { class: 'w-ic', html: svg('carpeta', 18) }), h('b', {}, w.nombre || 'Carpeta'), h('span', { class: 'tenue' }, 'Abrir')),
      archivos ? (archivos.length ? h('div', { class: 'w-carpeta-grilla' }, ...archivos.map((x) => {
        const rel = unir(w.r || '', x.nombre); const k = `${w.c}|${rel}|${x.fecha}|${x.bytes}`;
        const ic = h('span', { class: 'ic mini', html: svg(ICONO_EXT(x.nombre), 22) });
        if (TIPO_EXT(x.nombre) !== 'otro') { Object.assign(ic.dataset, { mini: k, c: w.c, r: rel }); if (minis.has(k)) ponerMini(ic, minis.get(k)); else if (observadorMinis) setTimeout(() => observadorMinis.observe(ic), 0); }
        return h('button', { type: 'button', title: x.nombre, 'aria-label': x.nombre, onclick: async () => { irACarpetas(); entrarPC(w.c, w.r || ''); await cargarCarpetaPC(); abrirDePC(x); } }, ic);
      })) : h('p', { class: 'tenue' }, 'Vacía.')) : h('p', { class: 'tenue' }, 'Cargando…'));
  };
  pintarCaja();
  const d = archivosW.get(clave);
  if (!d || Date.now() - d.t > 60000) {
    archivosW.set(clave, { t: Date.now(), lista: d ? d.lista : null });
    api(`/api/pc-archivos/lista?c=${encodeURIComponent(w.c)}&r=${encodeURIComponent(w.r || '')}`).then((r) => { archivosW.set(clave, { t: Date.now(), lista: r.entradas || [] }); pintarCaja(); }).catch(() => {});
  }
  return caja;
}
function contenidoW(w) {
  const e = estado || {};
  const boton = (ic, texto, fn, extra = {}) => h('button', { type: 'button', class: 'w-boton', onclick: (ev) => fn(ev.currentTarget), ...extra }, h('span', { class: 'w-ic', html: svg(ic, w.alto === 2 ? 30 : 22) }), h('span', {}, texto));
  switch (w.tipo) {
    case 'estado': {
      const modo = (e.modos || []).find((m) => m.id === e.modo);
      if (!conectado) {
        const puede = NATIVO && guardado.leer('despertar', null);
        return h('div', { class: 'w-estado apagada' }, h('span', { class: 'punto-vivo apagado' }), h('button', { type: 'button', class: 'we-texto', onclick: () => irA('pc') }, h('b', {}, estado ? 'Tu PC no responde' : 'Buscando tu PC…')),
          puede ? h('button', { type: 'button', class: 'chico principal', onclick: (ev) => prenderPC(ev.currentTarget) }, 'Prender') : null);
      }
      return h('button', { type: 'button', class: 'w-estado', onclick: () => irA('pc') }, h('span', { class: 'punto-vivo' }),
        h('span', { class: 'we-texto' }, h('b', {}, e.pc || 'PC prendida'), h('small', {}, [modo ? `Modo ${modo.nombre.toLowerCase()}` : '', usoPc(), e.whatsapp && e.whatsapp !== 'conectado' ? 'WhatsApp desconectado' : ''].filter(Boolean).join(' · '))),
        h('span', { class: 'we-flecha', html: svg('atras', 16) }));
    }
    case 'atajos': {
      const porFila = w.tam === 2 ? 4 : 2;
      const items = (Array.isArray(w.items) ? w.items : ATAJOS_DE_SIEMPRE).map(accionDe).filter(Boolean).slice(0, porFila * (w.alto === 2 ? 2 : 1));
      if (!items.length) return h('button', { type: 'button', class: 'w-info tenue', onclick: () => elegirAtajos(w) }, 'Elegí tus atajos');
      return h('div', { class: 'w-atajos', style: `--col:${porFila}` }, ...items.map(([ic, t, fn]) => h('button', { type: 'button', onclick: (ev) => fn(ev.currentTarget) }, h('span', { class: 'w-ic', html: svg(ic, 22) }), h('span', {}, t))));
    }
    case 'accion': {
      const a = accionDe(w.accion || '');
      return a ? boton(a[0], a[1], a[2]) : boton('estrella', 'Atajo borrado', () => {});
    }
    case 'descargar': {
      if (!(w.tam === 2)) return boton('bajar', 'Descargar', () => abrirDescargar());
      // Una fila como la de "Pedile algo": el link y el botón de bajar. Abajo, cómo (se recuerda, igual que en la hoja).
      const campo = h('input', { type: 'url', placeholder: 'Pegá un link', inputmode: 'url', autocomplete: 'off', 'aria-label': 'Link para descargar', enterkeyhint: 'go' });
      let [modo, para] = guardado.leer('descarga.como', 'video-celular').split('-');
      if (soloCelu()) para = 'celular';
      const elegir = (opciones, actual, alElegir) => {
        const caja = h('div', { class: 'segmentado', role: 'radiogroup' });
        const pintar = (v) => caja.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === v)));
        caja.append(...opciones.map(([v, t]) => h('button', { type: 'button', role: 'radio', 'data-v': v, onclick: () => { alElegir(v); pintar(v); guardado.escribir('descarga.como', `${modo}-${para}`); } }, t)));
        pintar(actual); return caja;
      };
      const boton = h('button', { type: 'button', class: 'icono principal', 'aria-label': 'Descargar', html: svg('bajar', 20) });
      boton.onclick = async () => {
        let l = linkDe(campo.value);
        if (!l && !campo.value.trim()) { try { l = linkDe(await navigator.clipboard.readText()); if (l) campo.value = l; } catch {} }
        if (!l) { aviso(campo.value.trim() ? 'Ese link no lo reconozco.' : 'Pegá un link primero.'); campo.focus(); return; }
        boton.disabled = true;
        try { const r = await pedirDescarga(l, modo, para); campo.value = ''; if (!r.esperando) aviso(r.texto || 'Lo estoy bajando.', { tipo: 'bien', accion: { texto: 'Ver', hacer: () => irAUbicacion('raiz') } }); }
        catch (x) { aviso(errorDe(x), { tipo: 'mal' }); } finally { boton.disabled = false; }
      };
      campo.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); boton.click(); } });
      const activas = w.alto === 2 ? todasLasDescargas().filter((d) => d.estado === 'bajando' || d.estado === 'espera' || trayendo.has(d.id)).slice(0, 2) : [];
      return h('div', { class: 'w-descargar' },
        h('div', { class: 'h-fila' }, campo, boton),
        h('div', { class: `d-como${soloCelu() ? ' solo' : ''}` },
          elegir([['video', 'Video'], ['audio', 'Audio']], modo, (v) => { modo = v; }),
          soloCelu() ? null : elegir([['celular', 'Al celular'], ['pc', 'En la PC']], para, (v) => { para = v; })),
        ...activas.map((d) => { const t = trayendo.get(d.id); const pct = t !== undefined ? Math.round(t * 100) : d.pct || 0; return h('div', { class: 'w-fila' }, h('span', {}, h('b', {}, d.nombre || 'Video'), h('small', {}, `${pct}%`)), h('div', { class: 'progreso' }, h('i', { style: `width:${pct}%` }))); }));
    }
    case 'whatsapp': return boton('whatsapp', w.para ? `WhatsApp a ${w.para}` : 'WhatsApp', () => editarWhatsApp(w.para || ''));
    case 'hoy': {
      const hoyStr = new Date().toDateString();
      const evs = (datosInicio.agenda || []).filter((x) => x.fin > Date.now() && new Date(x.inicio).toDateString() === hoyStr).map((x) => ({ ic: 'calendario', t: x.titulo, sub: enCuanto(x), k: x.inicio }));
      const ns = (datosInicio.notas || []).filter((n) => n.cuando && !n.avisada && new Date(n.cuando).toDateString() === hoyStr).map((n) => ({ ic: 'reloj', t: n.texto, sub: hhmm(n.cuando), k: n.cuando }));
      const todo = [...evs, ...ns].sort((a, b) => a.k - b.k).slice(0, w.alto === 2 ? 4 : 2);
      return h('button', { type: 'button', class: 'w-lista', onclick: () => irA('calendario') },
        h('span', { class: 'w-sub' }, 'Para hoy'),
        ...(todo.length ? todo.map((x) => h('span', { class: 'w-fila' }, h('span', { class: 'w-ic', html: svg(x.ic, 18) }), h('span', {}, h('b', {}, x.t), h('small', {}, x.sub)))) : [h('span', { class: 'tenue' }, 'Nada para hoy.')]));
    }
    case 'reloj': {
      const d = new Date();
      return h('div', { class: 'w-reloj' }, h('b', {}, hhmm(d)), h('span', {}, d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })));
    }
    case 'clima': {
      const c = datosInicio.clima;
      if (!c || c.sinCiudad || c.error) return c && (c.sinCiudad || c.error) ? h('button', { type: 'button', class: 'w-info tenue w-falta', onclick: () => irA('ajustes') }, c.error ? 'No pude ver el clima. Revisá tu ciudad.' : 'Elegí tu ciudad para ver el clima') : h('div', { class: 'w-info tenue' }, 'Clima…');
      if (c.error) return h('div', { class: 'w-info tenue' }, 'El clima no respondió.');
      return h('button', { type: 'button', class: 'w-clima', onclick: () => decirAJarvis('¿Cómo está el clima?') },
        h('span', { class: 'w-ic', html: svg(ICONO_CIELO(c.codigo, c.dia), 30) }),
        h('span', {}, h('b', {}, `${c.temp}°`), h('small', {}, w.tam === 2 ? `${c.cielo} · ${c.ciudad}` : c.cielo),
          w.alto === 2 && c.max != null ? h('small', {}, `Máx ${c.max}° · Mín ${c.min}°${c.lluvia != null ? ` · Lluvia ${c.lluvia}%` : ''}`) : null));
    }
    case 'agenda': {
      const evs = (datosInicio.agenda || []).filter((x) => x.fin > Date.now()).slice(0, w.alto === 2 ? 3 : 1);
      if (!evs.length) return h('button', { type: 'button', class: 'w-lista', onclick: () => irA('calendario') }, h('span', { class: 'tenue' }, 'Sin eventos.'));
      return h('button', { type: 'button', class: 'w-lista', onclick: () => irA('calendario') }, ...evs.map((ev) => h('span', { class: 'w-fila' }, h('span', { class: 'w-ic', html: svg('calendario', 18) }), h('span', {}, h('b', {}, ev.titulo), h('small', {}, enCuanto(ev))))));
    }
    case 'notas': {
      const ns = (datosInicio.notas || []).slice(0, w.alto === 2 ? 5 : 2);
      if (!ns.length) return h('button', { type: 'button', class: 'w-info tenue', onclick: () => irA('notas') }, 'Sin notas.');
      return h('button', { type: 'button', class: 'w-lista', onclick: () => irA('notas') }, ...ns.map((n) => h('span', { class: 'w-fila' }, h('span', { class: 'w-ic', html: svg(n.cuando && !n.avisada ? 'reloj' : 'nota', 18) }), h('span', {}, h('b', {}, n.texto), n.cuando ? h('small', {}, cuandoNota(n.cuando)) : null))));
    }
    case 'nota': {
      const campo = h('input', { type: 'text', placeholder: 'Anotá algo…', maxlength: '500', 'aria-label': 'Nota rápida' });
      const mandar = async (b) => { const t = campo.value.trim(); if (!t) return; const r = await accion({ tipo: 'nota', texto: t }, b); if (r) { campo.value = ''; ultimoInicio = 0; cargarInicio(true); } };
      campo.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); mandar(null); } });
      return h('div', { class: 'w-nota' }, campo, h('button', { type: 'button', class: 'icono principal', 'aria-label': 'Guardar nota', html: svg('mas'), onclick: (ev) => mandar(ev.currentTarget) }));
    }
    case 'rutinas': {
      const rs = [...(e.rutinas || [])].sort((a, b) => (b.rapida - a.rapida)).slice(0, 8);
      if (!rs.length) return h('div', { class: 'w-info tenue' }, 'Sin rutinas.');
      return h('div', { class: 'w-rutinas' }, ...rs.map((r) => h('button', { type: 'button', class: 'rutina', onclick: (ev) => accion({ tipo: 'rutina', id: r.id }, ev.currentTarget) }, h('span', { html: svg(r.icono || 'rayo', 20) }), h('span', {}, r.nombre))));
    }
    case 'rutina': {
      const r = (e.rutinas || []).find((x) => x.id === w.rutina);
      return boton(r ? (r.icono || 'estrella') : 'estrella', r ? r.nombre : 'Rutina borrada', (b) => r && accion({ tipo: 'rutina', id: r.id }, b));
    }
    case 'modos':
      return h('div', { class: 'fichas', role: 'radiogroup', 'aria-label': 'Modo de Jarvis' }, ...(e.modos || []).map((m) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(m.id === e.modo), class: m.id === e.modo ? 'on' : '', onclick: (ev) => accion({ tipo: 'modo', modo: m.id }, ev.currentTarget) }, m.nombre)));
    case 'modo': {
      const m = (e.modos || []).find((x) => x.id === w.modo);
      return boton('modos', m ? `Modo ${m.nombre.toLowerCase()}` : 'Modo borrado', (b) => m && accion({ tipo: 'modo', modo: m.id }, b), { 'aria-pressed': String(!!m && e.modo === m.id), class: `w-boton${m && e.modo === m.id ? ' activo' : ''}` });
    }
    case 'musica': {
      const mu = e.musica || {};
      const ctrl = (acc, ic, etiqueta, clase = '') => h('button', { type: 'button', class: `icono ${clase}`, 'aria-label': etiqueta, html: svg(ic, clase ? 24 : 20), onclick: (ev) => accion({ tipo: 'musica', accion: acc }, ev.currentTarget) });
      const disco = h('span', { class: 'm-disco', html: svg('musica', 22) });
      if (mu.tapa) disco.append(h('img', { src: mu.tapa, alt: '', onerror: (ev) => ev.target.remove() }));
      return h('div', { class: 'w-musica' },
        h('div', { class: 'm-fila' }, disco,
          h('span', { class: `m-titulo${mu.cancion ? '' : ' vacio'}` }, h('b', {}, mu.cancion || 'Nada sonando'), mu.cancion ? h('small', {}, [mu.artista, mu.destino ? `en ${mu.destino}` : ''].filter(Boolean).join(' · ')) : null)),
        h('div', { class: 'm-botones' },
          ctrl('anterior', 'anterior', 'Anterior'), ctrl('alternar', mu.sonando ? 'pausa' : 'play', 'Pausa o play', 'grande'), ctrl('siguiente', 'siguiente', 'Siguiente'),
          h('button', { type: 'button', class: `icono${mu.destino ? ' activo' : ''}`, 'aria-label': 'Escuchar en otro aparato', html: svg('cast', 20), onclick: () => elegirAparato() })));
    }
    case 'volumen': {
      const barra = h('input', { type: 'range', min: '0', max: '100', step: '5', value: String(volumenLocal), 'aria-label': 'Volumen de la PC' });
      barra.addEventListener('change', () => { volumenLocal = Number(barra.value); guardado.escribir('volumen', volumenLocal); accion({ tipo: 'volumen', nivel: volumenLocal }); });
      return h('div', { class: 'w-volumen' }, h('span', { class: 'w-ic', html: svg('parlante', 22) }), barra, h('button', { type: 'button', class: 'icono', 'aria-label': 'Silenciar la PC', html: svg('mudo', 22), onclick: (ev) => accion({ tipo: 'volumen', mudo: true }, ev.currentTarget) }));
    }
    case 'clip-guardar': return boton('clip', 'Guardar clip', (b) => accion({ tipo: 'clip', accion: 'guardar' }, b));
    case 'captura': return boton('camara', 'Captura', (b) => accion({ tipo: 'clip', accion: 'captura' }, b));
    case 'frase': return boton('charla', w.nombre || w.texto || 'Atajo', () => decirAJarvis(w.texto || ''));
    case 'hablar': return contenidoHablar(w);
    case 'camara': return contenidoCamara(w);
    case 'pc': setTimeout(refrescarWidgetPc, 50); return contenidoPc(w);
    case 'prender': {
      if (conectado) {
        if (w.alto !== 2) return boton('apagar', 'PC prendida', () => irA('pc'), { 'aria-label': 'La PC está prendida' });
        return h('div', { class: 'w-energia' }, h('b', {}, 'PC prendida'),
          h('div', { class: 'w-energia-botones' }, ...[['bloquear', 'Bloquear'], ['suspender', 'Suspender'], ['apagar', 'Apagar']].map(([t, n]) => h('button', { type: 'button', onclick: () => (t === 'bloquear' ? remoto({ tipo: t }, { avisar: true }) : confirmarEnergia(t)) }, n))));
      }
      return boton('apagar', NATIVO ? 'Prender la PC' : 'La PC no responde', (b) => { if (NATIVO) prenderPC(b); else refrescar(); }, { class: 'w-boton w-prender' });
    }
    case 'escritorio': return boton('tele', w.tam === 2 ? 'Ver la pantalla de la PC' : 'Escritorio', () => abrirEscritorio());
    case 'mouse': {
      if (!(w.tam === 2 && w.alto === 2)) return boton('mouse', 'Mouse y teclado', () => irA('control'));
      const tp = h('div', { class: 'w-touchpad', role: 'application', 'aria-label': 'Touchpad de la PC' }, h('span', { class: 'tenue', html: svg('mouse', 22) }));
      if (!editando) armarTouchpad(tp);
      return h('div', { class: 'w-mouse' }, tp, h('div', { class: 'w-mouse-botones' },
        h('button', { type: 'button', 'aria-label': 'Clic', html: svg('mouse', 18), onclick: () => { vibrar(); remoto({ tipo: 'clic' }); } }),
        h('button', { type: 'button', 'aria-label': 'Clic derecho', html: svg('clicder', 18), onclick: () => { vibrar(); remoto({ tipo: 'clic', boton: 'derecho' }); } }),
        h('button', { type: 'button', 'aria-label': 'Teclado y más', html: svg('teclado', 18), onclick: () => irA('control') })));
    }
    case 'carpeta': return contenidoCarpetaW(w, boton);
    default: return h('span');
  }
}

// ---------- Voz: hablarle a Jarvis desde el celular ----------
// En la app de Android, el reconocimiento de voz de Android (plugin JarvisVoz); en el navegador, el de Chrome si existe.
const VOZ = NATIVO ? (CAP.registerPlugin ? CAP.registerPlugin('JarvisVoz') : (CAP.Plugins || {}).JarvisVoz) : null;
const ReconocerWeb = window.SpeechRecognition || window.webkitSpeechRecognition;
const puedeEscuchar = () => !!(VOZ || ReconocerWeb);
let escuchandoAhora = null; // { cortar }
async function escucharVoz({ alParcial = () => {}, alEstado = () => {} } = {}) {
  if (escuchandoAhora) { escuchandoAhora.cortar(); return ''; }
  if (VOZ) return escucharConVoz({ alParcial, alEstado });
  return escucharWeb({ alParcial, alEstado });
}
async function escucharConVoz({ alParcial, alEstado }) {
  {
    const oyentes = await Promise.all([VOZ.addListener('vozParcial', (d) => alParcial(d.texto || '')), VOZ.addListener('vozEstado', (d) => alEstado(d.estado))]).catch(() => []);
    escuchandoAhora = { cortar: () => VOZ.dejarDeEscuchar().catch(() => {}) };
    alEstado('escuchando');
    try { const r = await VOZ.escuchar({ idioma: 'es-AR' }); return (r && r.texto) || ''; }
    catch (e) { if (/not implemented|UNIMPLEMENTED/i.test(e.message || '')) throw new Error('Para hablarle, actualizá la app (menú → Buscar actualizaciones).'); throw e; }
    finally { escuchandoAhora = null; oyentes.forEach((o) => o && o.remove && o.remove()); alEstado('fin'); }
  }
}
function escucharWeb({ alParcial, alEstado }) {
  if (!ReconocerWeb) throw new Error('Este navegador no reconoce la voz.');
  return new Promise((ok, mal) => {
    const r = new ReconocerWeb();
    r.lang = 'es-AR'; r.interimResults = true; r.maxAlternatives = 1;
    let final = '';
    r.onresult = (ev) => { let t = ''; for (const x of ev.results) t += x[0].transcript; alParcial(t); if (ev.results[ev.results.length - 1].isFinal) final = t; };
    r.onerror = (ev) => { escuchandoAhora = null; alEstado('fin'); mal(new Error(ev.error === 'no-speech' ? 'No te escuché.' : ev.error === 'not-allowed' ? 'Sin permiso para usar el micrófono.' : `No pude escuchar (${ev.error}).`)); };
    r.onend = () => { escuchandoAhora = null; alEstado('fin'); ok(final); };
    escuchandoAhora = { cortar: () => r.stop() };
    alEstado('escuchando');
    r.start();
  });
}
function leerEnVozAlta(texto) {
  const t = String(texto || '').slice(0, 600);
  if (!t) return;
  if (VOZ) { VOZ.hablar({ texto: t }).catch(() => {}); return; }
  try { const u = new SpeechSynthesisUtterance(t); u.lang = 'es-AR'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {}
}
// Botón de micrófono reutilizable (widget y Charla): escucha, muestra lo que entiende en el campo y lo manda.
function botonMic(campo, alTerminar) {
  const b = h('button', { type: 'button', class: 'icono mic', 'aria-label': 'Hablarle a Jarvis', html: svg('mic', 22) });
  b.hidden = !puedeEscuchar();
  b.addEventListener('click', async () => {
    if (escuchandoAhora) { escuchandoAhora.cortar(); return; }
    const antes = campo.value;
    try {
      const texto = await escucharVoz({
        alParcial: (t) => { campo.value = t; campo.dispatchEvent(new Event('input')); },
        alEstado: (e) => { b.classList.toggle('escuchando', e === 'escuchando' || e === 'hablando'); b.setAttribute('aria-label', e === 'escuchando' || e === 'hablando' ? 'Escuchando… tocá para terminar' : 'Hablarle a Jarvis'); },
      });
      if (texto.trim()) { campo.value = ''; campo.dispatchEvent(new Event('input')); alTerminar(texto.trim()); } else campo.value = antes;
    } catch (e) { campo.value = antes; aviso(e.message, { tipo: 'mal', ms: 5000 }); }
  });
  return b;
}
// También en la Charla.
{
  const f = $('#form-texto');
  f.insertBefore(botonMic(campoTexto, (t) => mandarTexto(t)), $('#enviar'));
}

// ---------- Cámara de seguridad ----------
// La PC manda WebM en vivo (VP8 + Opus); acá se arma con Media Source y se mantiene pegado al "en vivo".
const hojaCam = $('#hoja-camara');
let camara = null; // { ctrl, ms, url, desde, reloj }
const camOpciones = guardado.leer('camara.opciones', { video: true, audio: true, calidad: 'normal' });
function pintarCamaraControles() {
  const vig = !!(estado && estado.camara && estado.camara.vigilando);
  const hablar = botonCtl({ ic: 'mic', t: 'Hablar', etiqueta: 'Mantené apretado para hablar por los parlantes de la PC', id: 'cam-hablar' });
  hablar.addEventListener('pointerdown', (e) => { e.preventDefault(); empezarAHablar(hablar); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => hablar.addEventListener(t, dejarDeHablar));
  hablar.addEventListener('contextmenu', (e) => e.preventDefault());
  $('#cam-barra').replaceChildren(hablar,
    botonCtl({ ic: camOpciones.audio ? 'parlante' : 'mudo', t: 'Sonido', on: camOpciones.audio, fn: () => { camOpciones.audio = !camOpciones.audio; if (!camOpciones.audio && !camOpciones.video) camOpciones.video = true; guardado.escribir('camara.opciones', camOpciones); abrirCamara(); } }),
    botonCtl({ ic: 'ojo', t: 'Video', on: camOpciones.video, fn: () => { camOpciones.video = !camOpciones.video; if (!camOpciones.video) camOpciones.audio = true; guardado.escribir('camara.opciones', camOpciones); abrirCamara(); } }),
    botonCtl({ ic: 'campana', t: 'Alarma', on: vig, etiqueta: vig ? 'Apagar la alarma de movimiento' : 'Alarma: avisarme si hay movimiento', fn: () => cambiarVigilancia(!vig) }),
    botonCtl({ ic: 'expandir', t: 'Completa', etiqueta: 'Pantalla completa', fn: () => { const v = $('#cam-caja'); (document.fullscreenElement ? document.exitFullscreen() : v.requestFullscreen()).catch(() => {}); } }));
}
function cerrarCamara() {
  if (!camara) return;
  try { camara.ctrl.abort(); } catch {}
  clearInterval(camara.reloj);
  const v = $('#cam-video-el'); v.pause(); v.removeAttribute('src'); v.load();
  URL.revokeObjectURL(camara.url);
  camara = null;
}
async function abrirCamara() {
  pintarCamaraControles();
  if (!hojaCam.open) hojaCam.showModal();
  cerrarCamara();
  const est = $('#cam-estado');
  est.textContent = 'Conectando…'; est.className = 'vr-estado';
  const v = $('#cam-video-el');
  $('#cam-caja').classList.add('cargando');
  v.classList.toggle('solo-audio', !camOpciones.video);
  const ctrl = new AbortController();
  const ms = new MediaSource();
  const url = URL.createObjectURL(ms);
  camara = { ctrl, ms, url, desde: 0, reloj: null };
  const mio = camara;
  v.src = url;
  v.muted = !camOpciones.audio;
  try {
    await new Promise((ok) => ms.addEventListener('sourceopen', ok, { once: true }));
    const q = `video=${camOpciones.video ? 1 : 0}&audio=${camOpciones.audio ? 1 : 0}&calidad=${camOpciones.calidad}`;
    const r = await fetch(u(`/api/camara/vivo?${q}`), { headers: { Authorization: `Bearer ${guardado.token}` }, signal: ctrl.signal, cache: 'no-store' });
    if (!r.ok) { let m = 'No pude abrir la cámara.'; try { m = (await r.json()).error || m; } catch {} throw new Error(m); }
    const codec = r.headers.get('X-Jarvis-Codec') || (camOpciones.video ? 'video/webm;codecs=vp8,opus' : 'audio/webm;codecs=opus');
    const tipo = codec.replace(/;codecs=([^;]+)/, '; codecs="$1"');
    if (!MediaSource.isTypeSupported(tipo)) throw new Error('Este celular no puede reproducir el video de la cámara.');
    const sb = ms.addSourceBuffer(tipo);
    sb.mode = 'sequence';
    const cola = [];
    const seguir = () => {
      if (sb.updating || !cola.length || ms.readyState !== 'open') return;
      try { sb.appendBuffer(cola.shift()); } catch (e) { if (e.name === 'QuotaExceededError') { try { sb.remove(0, Math.max(0, v.currentTime - 5)); } catch {} } }
    };
    sb.addEventListener('updateend', () => {
      // Pegado al vivo: si se atrasa más de 1,5 s, salta al final. Lo viejo se borra para no llenar la memoria.
      if (v.buffered.length) {
        const fin = v.buffered.end(v.buffered.length - 1);
        if (fin - v.currentTime > 1.5) v.currentTime = Math.max(0, fin - 0.4);
        if (v.currentTime > 30 && !sb.updating) { try { sb.remove(0, v.currentTime - 20); return; } catch {} }
      }
      seguir();
    });
    const lector = r.body.getReader();
    let primero = true;
    for (;;) {
      const { value, done } = await lector.read();
      if (done || camara !== mio) break;
      cola.push(value); seguir();
      if (primero) {
        primero = false;
        v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
        v.addEventListener('playing', () => $('#cam-caja').classList.remove('cargando'), { once: true });
        if (!camOpciones.video) $('#cam-caja').classList.remove('cargando');
        mio.desde = Date.now();
        est.className = 'vr-estado vivo';
        const pintarTiempo = () => { const s = Math.round((Date.now() - mio.desde) / 1000); est.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}${camOpciones.video ? '' : ' · solo sonido'}`; };
        pintarTiempo(); mio.reloj = setInterval(pintarTiempo, 1000);
      }
    }
    if (camara === mio) { est.textContent = 'La PC cortó la transmisión.'; est.className = 'vr-estado mal'; $('#cam-caja').classList.remove('cargando'); }
  } catch (e) {
    if (camara !== mio || e.name === 'AbortError') return;
    est.textContent = e instanceof TypeError ? 'Tu PC no responde.' : e.message; est.className = 'vr-estado mal';
    $('#cam-caja').classList.remove('cargando');
  }
}
$('#cam-cerrar').addEventListener('click', () => { cerrarCamara(); hojaCam.close(); });
hojaCam.addEventListener('close', cerrarCamara);
$('#cam-opciones').innerHTML = svg('puntos', 22);
$('#cam-opciones').addEventListener('click', () => abrirLista('', [
  { icono: 'camara', nombre: 'Calidad normal', marcado: camOpciones.calidad !== 'alta', fn: () => { camOpciones.calidad = 'normal'; guardado.escribir('camara.opciones', camOpciones); abrirCamara(); } },
  { icono: 'camara', nombre: 'Calidad alta (HD)', marcado: camOpciones.calidad === 'alta', fn: () => { camOpciones.calidad = 'alta'; guardado.escribir('camara.opciones', camOpciones); abrirCamara(); } },
  { icono: 'info', nombre: 'Qué hace la alarma', fn: () => abrirInfo('vigilar') },
]));
$('#cam-cerrar').innerHTML = svg('cerrar', 22);

// ---------- Widgets: editar como en el inicio del celular ----------
// Mantener apretado un widget (o tocar Editar): se pueden arrastrar para ordenarlos, agrandarlos desde la esquina,
// tocarlos para elegir tamaño y color, y sacarlos con la cruz (con Deshacer).
let editando = false;
let quitadoReciente = null;
const vibrar = (ms = 12) => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };
function contenidoHablar(w) {
  const campo = h('input', { type: 'text', placeholder: 'Pedile algo a Jarvis', maxlength: '2000', 'aria-label': 'Escribile a Jarvis', enterkeyhint: 'send' });
  const salida = h('div', { class: 'h-salida', 'aria-live': 'polite' });
  const ultima = guardado.leer('hablar.ultima', null);
  const pintarSalida = (x) => {
    if (!x) { salida.replaceChildren(); return; }
    salida.replaceChildren(h('small', { class: 'tenue' }, `Vos: ${x.pedido}`), x.pensando ? h('span', { class: 'pensando-mini' }, h('i'), h('i'), h('i')) : h('p', { class: x.error ? 'mal' : '' }, x.respuesta));
  };
  pintarSalida(ultima);
  const mandar = async (texto) => {
    const t = String(texto || '').trim(); if (!t) return;
    campo.value = '';
    pintarSalida({ pedido: t, pensando: true });
    sumar('vos', t);
    try {
      const r = await preguntarAJarvis(t);
      const x = { pedido: t, respuesta: r.texto || 'Listo.' };
      sumar('jarvis', x.respuesta); guardado.escribir('hablar.ultima', x); pintarSalida(x);
      if (w.alto !== 2) aviso(x.respuesta, { ms: Math.min(12000, 3000 + x.respuesta.length * 50) });
      if (w.voz) leerEnVozAlta(x.respuesta);
      refrescar({ silencioso: true }); ultimoInicio = 0; cargarInicio(true);
    } catch (e) {
      if (e instanceof NoVinculado) return;
      const x = { pedido: t, respuesta: e instanceof SinPC ? 'Tu PC no responde.' : e.message, error: true };
      pintarSalida(x); aviso(x.respuesta, { tipo: 'mal' });
    }
  };
  campo.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); mandar(campo.value); } });
  return h('div', { class: 'w-hablar' },
    w.alto === 2 ? salida : null,
    h('div', { class: 'h-fila' }, campo, botonMic(campo, mandar),
      h('button', { type: 'button', class: 'icono principal', 'aria-label': 'Mandar', html: svg('enviar', 20), onclick: () => mandar(campo.value) })));
}
function contenidoCamara(w) {
  const permitida = !(estado && estado.camara && estado.camara.permitida === false);
  const grande = w.alto === 2 || w.tam === 2;
  return h('button', { type: 'button', class: 'w-camara', onclick: () => abrirCamara() },
    h('span', { class: 'cam-icono', html: svg('camara', grande ? 30 : 24) }),
    h('span', {}, h('b', {}, 'Cámara'), permitida ? null : h('small', {}, 'Apagada en la PC')),
    estado && estado.camara && estado.camara.mirando ? h('span', { class: 'cam-punto', 'aria-label': 'Alguien está mirando' }) : null);
}
// Avisos de la PC que piden algo (Jarvis nuevo para instalar, yt-dlp viejo): arriba del Inicio, con su botón.
function pintarAvisosSistema() {
  const caja = $('#avisos-sistema'); if (!caja) return;
  const lista = (datosInicio.sistema || []).filter((a) => !guardado.leer(`sistema.oculto.${a.id}.${a.titulo}`, false));
  caja.hidden = !lista.length;
  caja.replaceChildren(...lista.map((a) => h('div', { class: `aviso-sis ${a.tono || 'info'}` },
    h('span', { class: 'ic', html: svg(a.tono === 'mal' ? 'info' : a.id === 'jarvis' ? 'actualizar' : 'bajar', 20) }),
    h('div', { class: 'as-texto' }, h('b', {}, a.titulo), a.texto ? h('small', {}, a.texto) : null),
    h('div', { class: 'as-botones' },
      a.accion ? h('button', { type: 'button', class: 'chico principal', onclick: async (ev) => {
        const b = ev.currentTarget;
        if (a.accion.canal === 'actualizacion:instalar' && !confirm('Jarvis se reinicia en la PC para actualizarse. ¿Sigo?')) return;
        b.disabled = true;
        try { await pedirPC(a.accion.canal, ...(a.accion.args || [])); aviso(a.accion.canal === 'actualizacion:instalar' ? 'Listo: la PC se está actualizando.' : 'Listo.', { tipo: 'bien' }); ultimoInicio = 0; setTimeout(() => cargarInicio(true), 4000); }
        catch (e) { aviso(errorDe(e), { tipo: 'mal' }); b.disabled = false; }
      } }, a.accion.texto) : null,
      h('button', { type: 'button', class: 'icono', 'aria-label': 'Ocultar este aviso', html: svg('cerrar', 16), onclick: () => { guardado.escribir(`sistema.oculto.${a.id}.${a.titulo}`, true); pintarAvisosSistema(); } })))));
}
function pintarInicio() {
  const caja = $('#widgets');
  if (!caja) return;
  if (arrastre) return; // no se repinta en medio de un arrastre
  const hora = new Date().getHours();
  $('#saludo').textContent = `${hora < 6 ? 'Buenas noches' : hora < 13 ? 'Buen día' : hora < 20 ? 'Buenas tardes' : 'Buenas noches'}${estado && estado.usuario ? `, ${estado.usuario}` : guardado.leer('nombre', '') ? `, ${guardado.leer('nombre', '')}` : ''}`;
  pintarAvisosSistema();
  if (editando && caja.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
  if (!editando && caja.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') {
    // No pisar lo que se está escribiendo en "Hablale a Jarvis" o en la nota rápida.
    return;
  }
  caja.classList.toggle('editando', editando);
  caja.replaceChildren(...widgets.map((w) => {
    const t = TIPOS_W[w.tipo];
    const el = h('div', { class: `widget wt-${w.tipo} tam-${w.tam} alto-${w.alto}`, style: w.color ? `--c:${w.color}` : '', 'data-id': w.id }, contenidoW(w));
    if (editando) {
      el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', `${t.nombre}, ${NOMBRE_TAM(w.tam, w.alto).toLowerCase()}. Tocá para cambiarlo; arrastralo para moverlo.`);
      el.append(h('button', { type: 'button', class: 'w-quitar', 'aria-label': `Sacar ${t.nombre}`, html: svg('cerrar', 14), onclick: (ev) => { ev.stopPropagation(); quitarWidget(w.id); } }));
      if (puedeCrecer(w)) el.append(h('span', { class: 'w-asa', 'aria-hidden': 'true', html: svg('esquina', 16) }));
    }
    return el;
  }));
  if (!widgets.length) caja.append(h('button', { type: 'button', class: 'w-vacio', onclick: () => { if (!editando) empezarEdicion(); catalogo(); } }, h('span', { html: svg('mas', 24) }), h('span', {}, 'Agregá tu primer widget')));
}
const puedeCrecer = (w) => { const t = TIPOS_W[w.tipo]; return t.tams.length > 1 || (t.altos || [1]).length > 1; };
function quitarWidget(id) {
  const i = widgets.findIndex((x) => x.id === id);
  if (i < 0) return;
  const [w] = widgets.splice(i, 1);
  quitadoReciente = { w, i };
  guardarWidgets(); pintarInicio(); vibrar();
  aviso(`Saqué "${TIPOS_W[w.tipo].nombre}".`, { ms: 6000, accion: { texto: 'Deshacer', hacer: () => { if (!quitadoReciente) return; widgets.splice(Math.min(quitadoReciente.i, widgets.length), 0, quitadoReciente.w); quitadoReciente = null; guardarWidgets(); pintarInicio(); $('#aviso').hidden = true; } } });
}
function empezarEdicion() { editando = true; $('#editando').hidden = false; $('#editar-inicio').textContent = 'Listo'; vibrar(20); pintarInicio(); }
function terminarEdicion() { editando = false; $('#editando').hidden = true; $('#editar-inicio').textContent = 'Editar'; pintarInicio(); }
$('#editar-inicio').addEventListener('click', () => { if (editando) terminarEdicion(); else empezarEdicion(); });
$('#restaurar-inicio').addEventListener('click', () => { if (!confirm('¿Volver al inicio de siempre? Se pierden los cambios.')) return; widgets = INICIO_DE_SIEMPRE.map(normalizarW); guardarWidgets(); pintarInicio(); });

// Arrastrar (mover) y la esquina (agrandar). Con el dedo: mantener apretado ~0,4 s fuera de edición entra a editar y ya agarra.
let arrastre = null;
function scrollerDe(el) { for (let p = el.parentElement; p; p = p.parentElement) { const st = getComputedStyle(p); if (/(auto|scroll)/.test(st.overflowY) && p.scrollHeight > p.clientHeight) return p; } return document.scrollingElement; }
function flip(caja, cambio) {
  const antes = new Map([...caja.children].map((c) => [c, c.getBoundingClientRect()]));
  cambio();
  for (const c of caja.children) {
    if (arrastre && c === arrastre.el) continue;
    const a = antes.get(c); if (!a) continue;
    const d = c.getBoundingClientRect();
    const dx = a.left - d.left; const dy = a.top - d.top;
    if (!dx && !dy) continue;
    c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
}
function moverArrastre(x, y) {
  const a = arrastre;
  a.x = x; a.y = y;
  if (a.modo === 'mover') {
    const natural = { left: a.el.getBoundingClientRect().left - a.tx, top: a.el.getBoundingClientRect().top - a.ty };
    a.tx = x - a.offX - natural.left; a.ty = y - a.offY - natural.top;
    a.el.style.transform = `translate(${a.tx}px, ${a.ty}px) scale(1.04)`;
    // ¿Sobre qué widget está el dedo? Se ubica antes o después según de qué lado.
    a.el.style.pointerEvents = 'none';
    const debajo = document.elementFromPoint(x, y);
    a.el.style.pointerEvents = '';
    const otro = debajo && debajo.closest('.widget');
    if (otro && otro !== a.el && otro.parentElement === a.caja) {
      const r = otro.getBoundingClientRect();
      const despues = (y > r.top + r.height * 0.5 && x > r.left) || (x > r.left + r.width * 0.5 && y > r.top);
      const de = widgets.findIndex((w) => w.id === a.el.dataset.id);
      let a2 = widgets.findIndex((w) => w.id === otro.dataset.id) + (despues ? 1 : 0);
      if (a2 > de) a2 -= 1;
      if (a2 !== de && a2 >= 0) {
        flip(a.caja, () => {
          const [w] = widgets.splice(de, 1); widgets.splice(a2, 0, w);
          const ref = a.caja.children[a2 >= de ? a2 + 1 : a2];
          a.caja.insertBefore(a.el, a2 >= de ? (a.caja.children[a2 + 1] || null) : a.caja.children[a2]);
          void ref;
        });
        a.cambio = true; vibrar(8);
        const nat2 = { left: a.el.getBoundingClientRect().left - a.tx, top: a.el.getBoundingClientRect().top - a.ty };
        a.tx = x - a.offX - nat2.left; a.ty = y - a.offY - nat2.top;
        a.el.style.transform = `translate(${a.tx}px, ${a.ty}px) scale(1.04)`;
      }
    }
  } else {
    // Agrandar: ancho por la mitad de la grilla, alto por filas.
    const w = widgets.find((z) => z.id === a.el.dataset.id); const t = TIPOS_W[w.tipo];
    const g = a.caja.getBoundingClientRect(); const r = a.el.getBoundingClientRect();
    const tam = x > g.left + g.width * 0.62 ? 2 : (x < g.left + g.width * 0.45 ? 1 : (r.right > g.left + g.width * 0.75 ? 2 : 1));
    const fila = a.alturaFila;
    const alto = y - r.top > fila * 1.45 ? 2 : 1;
    const nt = t.tams.includes(tam) ? tam : w.tam; const na = (t.altos || [1]).includes(alto) ? alto : w.alto;
    if (nt !== w.tam || na !== w.alto) {
      flip(a.caja, () => { w.tam = nt; w.alto = na; a.el.className = a.el.className.replace(/tam-\d/, `tam-${nt}`).replace(/alto-\d/, `alto-${na}`); });
      a.cambio = true; vibrar(8);
    }
  }
  // Cerca de los bordes de la pantalla, desplaza.
  const borde = 70; const vh = window.innerHeight;
  a.velocidad = y < borde ? -Math.ceil((borde - y) / 6) : y > vh - borde - 70 ? Math.ceil((y - (vh - borde - 70)) / 6) : 0;
}
function bucleScroll() {
  if (!arrastre) return;
  if (arrastre.velocidad) { arrastre.scroller.scrollTop += arrastre.velocidad; moverArrastre(arrastre.x, arrastre.y); }
  requestAnimationFrame(bucleScroll);
}
function soltarArrastre() {
  const a = arrastre; if (!a) return;
  arrastre = null;
  a.el.classList.remove('agarrado'); a.el.style.transform = ''; a.el.style.zIndex = '';
  document.body.classList.remove('arrastrando');
  if (a.cambio) { guardarWidgets(); }
  if (a.modo === 'agrandar' || a.cambio) pintarInicio();
  return a;
}
function empezarArrastre(el, modo, x, y) {
  const caja = $('#widgets');
  const r = el.getBoundingClientRect();
  const filas = getComputedStyle(caja).gridAutoRows.match(/(\d+(\.\d+)?)px/);
  arrastre = { el, caja, modo, offX: x - r.left, offY: y - r.top, tx: 0, ty: 0, x, y, cambio: false, velocidad: 0, scroller: scrollerDe(caja), alturaFila: filas ? Number(filas[1]) : r.height };
  if (modo === 'mover') { el.classList.add('agarrado'); el.style.zIndex = '20'; el.style.transform = 'scale(1.04)'; }
  document.body.classList.add('arrastrando');
  vibrar(15);
  requestAnimationFrame(bucleScroll);
}
{
  const caja = $('#widgets');
  let espera = null;
  let inicio = null;
  caja.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.widget');
    if (!el || e.button > 0) return;
    const enAsa = e.target.closest('.w-asa');
    if (e.target.closest('.w-quitar')) return;
    inicio = { x: e.clientX, y: e.clientY, el, id: e.pointerId, tocado: false };
    if (editando && enAsa) { e.preventDefault(); empezarArrastre(el, 'agrandar', e.clientX, e.clientY); return; }
    // Fuera de edición no se roba el toque a los botones del widget salvo que se mantenga apretado.
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (!inicio) return;
      if (!editando) { empezarEdicion(); const nuevo = [...caja.children].find((c) => c.dataset.id === el.dataset.id); if (nuevo) inicio.el = nuevo; }
      empezarArrastre(inicio.el, 'mover', inicio.x, inicio.y);
    }, editando ? 160 : 420);
  });
  window.addEventListener('pointermove', (e) => {
    if (arrastre) { e.preventDefault(); moverArrastre(e.clientX, e.clientY); return; }
    if (inicio && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 9) { clearTimeout(espera); inicio = null; }
  }, { passive: false });
  // En el celular, una vez agarrado el widget, la pantalla no tiene que desplazarse con el dedo.
  window.addEventListener('touchmove', (e) => { if (arrastre) e.preventDefault(); }, { passive: false });
  const fin = (e) => {
    clearTimeout(espera);
    const a = soltarArrastre();
    const toque = inicio && !a && editando && e.type === 'pointerup' && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) < 9;
    const el = inicio && inicio.el;
    inicio = null;
    if (toque && el && !e.target.closest('.w-quitar, .w-asa')) ajustesWidget(el.dataset.id);
  };
  window.addEventListener('pointerup', fin);
  window.addEventListener('pointercancel', fin);
  caja.addEventListener('contextmenu', (e) => { if (e.target.closest('.widget')) e.preventDefault(); });
  caja.addEventListener('keydown', (e) => { if (editando && (e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('widget')) { e.preventDefault(); ajustesWidget(e.target.dataset.id); } });
}

// Ajustes de un widget: tamaño, color, orden (para quien no arrastra), opciones propias y sacarlo.
function ajustesWidget(id) {
  const w = widgets.find((x) => x.id === id); if (!w) return;
  const t = TIPOS_W[w.tipo];
  const tamanos = [];
  for (const a of (t.altos || [1])) for (const tm of t.tams) tamanos.push([tm, a]);
  tamanos.sort((x, y) => x[0] * x[1] - y[0] * y[1]);
  const aplicar = () => { guardarWidgets(); pintarInicio(); ajustesWidget(id); };
  const i = widgets.indexOf(w);
  $('#hw-titulo').textContent = t.nombre;
  $('#catalogo').replaceChildren(...[
    tamanos.length > 1 ? h('div', { class: 'wa-grupo' }, h('span', { class: 'wa-et' }, 'Tamaño'),
      h('div', { class: 'wa-tamanos', role: 'radiogroup', 'aria-label': 'Tamaño' }, tamanos.map(([tm, a]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(w.tam === tm && w.alto === a), class: `wa-tam${w.tam === tm && w.alto === a ? ' on' : ''}`, onclick: () => { w.tam = tm; w.alto = a; aplicar(); } },
        h('span', { class: `wa-dibujo t${tm} a${a}` }, h('i')), h('span', {}, NOMBRE_TAM(tm, a)))))) : null,
    h('div', { class: 'wa-grupo' }, h('span', { class: 'wa-et' }, 'Color'),
      h('div', { class: 'wa-colores', role: 'radiogroup', 'aria-label': 'Color' }, COLORES_W.map((c) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(w.color === c), 'aria-label': c ? `Color ${c}` : 'Color de siempre', class: `wa-color${w.color === c ? ' on' : ''}`, style: `--c:${c || 'var(--ojo)'}`, onclick: () => { w.color = c; aplicar(); } })))),
    (t.opciones || []).includes('voz') ? h('label', { class: 'wa-opcion' }, Object.assign(h('input', { type: 'checkbox', onchange: (ev) => { w.voz = ev.target.checked; guardarWidgets(); } }), { checked: !!w.voz }), h('span', {}, 'Leer la respuesta en voz alta en el celular')) : null,
    w.tipo === 'atajos' ? h('button', { type: 'button', class: 'w-opcion', onclick: () => elegirAtajos(w, () => ajustesWidget(id)) }, h('span', { class: 'w-ic', html: svg('cuadricula', 20) }), h('span', {}, 'Elegir los atajos')) : null,
    w.tipo === 'accion' ? h('button', { type: 'button', class: 'w-opcion', onclick: () => elegirUnaAccion((a) => { w.accion = a; aplicar(); }) }, h('span', { class: 'w-ic', html: svg('estrella', 20) }), h('span', {}, 'Cambiar el atajo')) : null,
    w.tipo === 'whatsapp' ? h('button', { type: 'button', class: 'w-opcion', onclick: () => { const p = prompt('¿A quién? (vacío: elegís cada vez)', w.para || ''); if (p === null) return; w.para = p.trim().slice(0, 80); aplicar(); } }, h('span', { class: 'w-ic', html: svg('whatsapp', 20) }), h('span', {}, w.para ? `Para: ${w.para}` : 'Fijar un contacto')) : null,
    w.tipo === 'frase' ? h('button', { type: 'button', class: 'w-opcion', onclick: () => { const tx = (prompt('¿Qué le dice a Jarvis?', w.texto || '') || '').trim(); if (!tx) return; w.texto = tx.slice(0, 300); w.nombre = ((prompt('Nombre del botón', w.nombre || tx.slice(0, 24)) || w.nombre || tx).trim()).slice(0, 30); aplicar(); } }, h('span', { class: 'w-ic', html: svg('charla', 20) }), h('span', {}, `Cambiar el atajo ("${w.texto || ''}")`)) : null,
    h('div', { class: 'wa-grupo' }, h('span', { class: 'wa-et' }, 'Lugar'),
      h('div', { class: 'wa-orden' },
        h('button', { type: 'button', disabled: i === 0, onclick: () => { widgets.splice(i, 1); widgets.unshift(w); aplicar(); } }, 'Primero'),
        h('button', { type: 'button', disabled: i === 0, onclick: () => { [widgets[i - 1], widgets[i]] = [widgets[i], widgets[i - 1]]; aplicar(); } }, h('span', { html: svg('arriba', 16) }), 'Subir'),
        h('button', { type: 'button', disabled: i === widgets.length - 1, onclick: () => { [widgets[i + 1], widgets[i]] = [widgets[i], widgets[i + 1]]; aplicar(); } }, h('span', { html: svg('abajo', 16) }), 'Bajar'))),
    h('button', { type: 'button', class: 'w-opcion peligro', onclick: () => { hojaW.close(); quitarWidget(id); } }, h('span', { class: 'w-ic', html: svg('cerrar', 20) }), h('span', {}, 'Sacar del inicio'))].filter(Boolean));
  if (!hojaW.open) hojaW.showModal();
}

const hojaW = $('#hoja-widgets');
// Una lista de opciones en la hoja de abajo (aparatos para la música, etc.).
function abrirLista(titulo, opciones) {
  $('#hw-titulo').textContent = titulo;
  $('#catalogo').replaceChildren(...opciones.map((o) => h('button', { type: 'button', class: `w-opcion${o.marcado ? ' on' : ''}`, 'aria-pressed': o.marcado ? 'true' : null, onclick: () => { hojaW.close(); o.fn(); } },
    h('span', { class: 'w-ic', html: svg(o.icono, 20) }), h('span', {}, o.nombre), o.marcado ? h('span', { class: 'w-marca', html: svg('tilde', 18) }) : null)));
  hojaW.showModal();
}
function elegirAparato() {
  const e = estado || {};
  const destino = (e.musica || {}).destino || '';
  const aparatos = e.aparatos || [];
  if (!aparatos.length) { aviso('No hay aparatos cargados. En la PC: Ajustes → Dispositivos → Teles y parlantes.', { tipo: 'mal', ms: 6000 }); return; }
  abrirLista('Escuchar en', [
    { icono: 'pc', nombre: 'Esta PC', marcado: !destino, fn: () => accion({ tipo: 'musica', accion: 'aLaPC' }) },
    ...aparatos.map((n) => ({ icono: 'cast', nombre: n, marcado: destino && destino.toLowerCase() === n.toLowerCase(), fn: () => accion({ tipo: 'musica', accion: 'enviar', dispositivo: n }) })),
  ]);
}
$('#hw-cerrar').addEventListener('click', () => hojaW.close());
function sumarWidget(w) {
  const t = TIPOS_W[w.tipo];
  widgets.push(normalizarW({ ...w, tam: w.tam || t.tams[t.tams.length - 1] }));
  guardarWidgets(); hojaW.close(); pintarInicio(); cargarInicio(true); vibrar();
  setTimeout(() => { const ult = $('#widgets').lastElementChild; if (ult) { ult.scrollIntoView({ behavior: 'smooth', block: 'center' }); ult.animate([{ boxShadow: '0 0 0 3px var(--ojo)' }, { boxShadow: '0 0 0 0 transparent' }], { duration: 900 }); } }, 50);
}
function catalogo() {
  const e = estado || {};
  const opcion = (ic, nombre, fn) => h('button', { type: 'button', class: 'w-opcion', onclick: fn }, h('span', { class: 'w-ic', html: svg(ic, 20) }), h('span', { class: 'wo-texto' }, h('span', {}, nombre)));
  $('#hw-titulo').textContent = 'Agregar un widget';
  const disponibles = Object.entries(TIPOS_W).filter(([k, t]) => !(t.unico && widgets.some((w) => w.tipo === k)));
  const grupos = ['Jarvis', 'Información', 'PC'];
  $('#catalogo').replaceChildren(...grupos.map((g) => {
    const items = disponibles.filter(([, t]) => t.grupo === g);
    if (!items.length) return null;
    return h('div', { class: 'cat-grupo' }, h('span', { class: 'wa-et' }, g), ...items.map(([k, t]) => opcion(t.icono, t.nombre, () => {
      if (t.datos === 'rutina') {
        $('#hw-titulo').textContent = '¿Qué rutina?';
        $('#catalogo').replaceChildren(...((e.rutinas || []).length ? e.rutinas.map((r) => opcion(r.icono || 'estrella', r.nombre, () => sumarWidget({ tipo: 'rutina', tam: 1, rutina: r.id }))) : [h('p', { class: 'tenue' }, 'Sin rutinas.')]));
        return;
      }
      if (t.datos === 'modo') {
        $('#hw-titulo').textContent = '¿Qué modo?';
        $('#catalogo').replaceChildren(...(e.modos || []).map((m) => opcion('modos', m.nombre, () => sumarWidget({ tipo: 'modo', tam: 1, modo: m.id }))));
        return;
      }
      if (t.datos === 'accion') { elegirUnaAccion((a) => sumarWidget({ tipo: 'accion', tam: 1, accion: a })); return; }
      if (k === 'atajos') { const w = { tipo: 'atajos', tam: 2, items: [] }; elegirAtajos(w, () => sumarWidget(w)); return; }
      if (t.datos === 'frase') {
        const texto = (prompt('¿Qué le decís a Jarvis con este botón? (por ejemplo: "poné música")') || '').trim();
        if (!texto) return;
        const nombre = (prompt('Nombre del botón', texto.slice(0, 24)) || texto).trim().slice(0, 30);
        sumarWidget({ tipo: 'frase', tam: 1, texto: texto.slice(0, 300), nombre });
        return;
      }
      sumarWidget({ tipo: k });
    }, t.detalle)));
  }).filter(Boolean), ...(disponibles.length ? [] : [h('p', { class: 'tenue' }, 'Ya tenés todos.')]));
  hojaW.showModal();
}
$('#sumar-widget').addEventListener('click', catalogo);
// Elegir una sola acción (para el widget "Un atajo").
function elegirUnaAccion(listo) {
  const e = estado || {};
  const op = (id, ic, nombre) => h('button', { type: 'button', class: 'w-opcion', onclick: () => listo(id) }, h('span', { class: 'w-ic', html: svg(ic, 20) }), h('span', {}, nombre));
  $('#hw-titulo').textContent = '¿Qué atajo?';
  $('#catalogo').replaceChildren(
    h('div', { class: 'cat-grupo' }, h('span', { class: 'wa-et' }, 'Acciones'), ...Object.entries(ACCIONES).map(([id, [ic, t]]) => op(id, ic, t))),
    (e.rutinas || []).length ? h('div', { class: 'cat-grupo' }, h('span', { class: 'wa-et' }, 'Rutinas'), ...e.rutinas.map((r) => op(`r:${r.id}`, r.icono || 'rayo', r.nombre))) : null,
      rutinasCelu().length ? h('div', { class: 'cat-grupo' }, h('span', { class: 'wa-et' }, 'Rutinas del celular'), ...rutinasCelu().map((r) => op(`rc:${r.id}`, r.icono || 'celu', r.nombre))) : null,
    (e.modos || []).length ? h('div', { class: 'cat-grupo' }, h('span', { class: 'wa-et' }, 'Modos'), ...e.modos.map((m) => op(`m:${m.id}`, 'modos', `Modo ${m.nombre.toLowerCase()}`))) : null);
  if (!hojaW.open) hojaW.showModal();
}
// Una sola vez: los que ya tenían el inicio armado reciben "Hablale a Jarvis" arriba de todo.
if (!guardado.leer('inicio.hablar', false)) { guardado.escribir('inicio.hablar', true); if (!widgets.some((w) => w.tipo === 'hablar')) { widgets.unshift(normalizarW({ tipo: 'hablar', tam: 2 })); guardarWidgets(); } }


// ---------- Avisos del celular (app de Android) ----------
// La PC dice qué avisar en las próximas 48 h (recordatorios y eventos, si en Ajustes → Celular se eligió el celular);
// Android los programa como notificaciones, aunque la app esté cerrada. Cada 15 minutos Android vuelve a preguntar solo.
const avisosActivos = () => guardado.leer('avisos', true);
async function sincronizarAvisos() {
  if (NATIVO && soloCelu()) { // sin PC: solo los recordatorios que anotó el celular
    if (!avisosActivos()) { nativo.programarAvisos({ avisos: [] }).catch(() => {}); return; }
    nativo.programarAvisos({ avisos: recordatoriosCelu().filter((x) => x.cuando > Date.now()) }).catch(() => {});
    return;
  }
  if (!NATIVO || !guardado.token) return;
  const pc = pcElegida();
  try { await nativo.configurarPC({ base: pc ? baseActual() : '', publica: (pc && pc.publica) || '', token: guardado.token, avisos: avisosActivos(), alInstante: !!guardado.leer('alInstante', false) }); } catch {}
  if (!avisosActivos()) { nativo.programarAvisos({ avisos: [] }).catch(() => {}); return; }
  // Los de la PC (la última lista que se pudo traer) más los que anotó el celular solo.
  try { const r = await api('/api/avisos', { espera: 10000 }); guardado.escribir('avisos.pc', r.avisos || []); } catch {}
  const locales = recordatoriosCelu().filter((x) => x.cuando > Date.now());
  try { await nativo.programarAvisos({ avisos: [...guardado.leer('avisos.pc', []), ...locales] }); } catch {}
}
function pintarMenuAvisos() { if (hojaActual === 'ajustes') pintarAjustes(); }
async function cambiarAvisos(activo) {
  guardado.escribir('avisos', !!activo);
  if (activo) await nativo.pedirPermisoAvisos().catch(() => {});
  sincronizarAvisos();
  aviso(activo ? 'Te aviso también en el celular.' : 'Este celular ya no avisa.', { tipo: 'bien' });
}

// Al volver a la app: si estaba afuera, ¿ya estoy en casa? (por la Wi-Fi es más rápido)
document.addEventListener('visibilitychange', () => { if (!document.hidden && modoAfuera) elegirCamino().then(() => refrescar({ silencioso: true })); });

// ---------- Botón "atrás" de Android ----------
// Cierra lo que esté abierto; si no hay nada, vuelve a Inicio; en Inicio, sale de la app.
function atras() {
  const dialogo = document.querySelector('dialog[open]');
  if (dialogo) { dialogo.close(); return; }
  if (editando) { terminarEdicion(); return; }
  // En el explorador de la PC, "atrás" sube de carpeta (y suelta la selección o la búsqueda primero).
  if (hojaActual === 'archivos' && donde === 'carpetas') {
    if (pcc.elegidos) { pcc.elegidos = null; pintarCarpetaPC(); return; }
    if (pcc.buscando) { pcc.buscando = false; pcc.buscar = ''; $('#pcc-buscar').value = ''; pintarCarpetaPC(); return; }
    $('#pcc-atras').click(); return;
  }
  if (hojaActual === 'archivos' && donde !== 'raiz') { irAUbicacion('raiz'); return; }
  if (hojaActual === 'control') { irA('pc'); return; }
  if (SUBHOJAS.includes(hojaActual)) { irA('mas'); return; }
  if (!$('#app').hidden && hojaActual !== 'inicio') { irA('inicio'); return; }
  nativo.salir();
}

// ---------- Lo propio de la app de Android ----------
function recibirCompartido(texto) {
  const link = linkDe(texto || '');
  if (!link || !guardado.token) return;
  irA('charla'); sumar('vos', link); ofrecerDescarga(link);
}
// Versiones: la app busca la última Release en GitHub y, si hay una más nueva, la baja y abre el instalador de Android.
const compararVersiones = (x, y) => { const n = (v) => String(v || '0').split('.').map((k) => parseInt(k, 10) || 0); const [a, b] = [n(x), n(y)]; for (let i = 0; i < 3; i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) - (b[i] || 0); return 0; };
let versionApp = '';
async function ultimaVersion() {
  const r = await fetch('https://api.github.com/repos/jsolaresc/jarvis/releases/latest', { cache: 'no-store' });
  if (!r.ok) throw new Error(`GitHub respondió ${r.status}`);
  const d = await r.json();
  const apk = (d.assets || []).find((x) => /\.apk$/i.test(x.name) && !/prueba|descargas/i.test(x.name)); // el de la app, no el extra
  return { version: String(d.tag_name || '').replace(/^v/, ''), url: apk ? apk.browser_download_url : '' };
}
let actualizando = false;
async function actualizarApp(url, version) {
  if (actualizando) return;
  actualizando = true;
  const oyente = await nativo.addListener('actualizacion', (p) => { if (p && p.pct >= 0) aviso(`Bajando la versión ${version}: ${p.pct} %`, { ms: 0 }); });
  try {
    aviso(`Bajando la versión ${version}…`, { ms: 0 });
    const r = await nativo.actualizar({ url });
    if (r && r.permiso === false) aviso('Android pide permiso para instalar: activalo y tocá "Actualizar".', { ms: 0, accion: { texto: 'Actualizar', hacer: () => actualizarApp(url, version) } });
    else aviso('Listo: tocá "Instalar" (o "Actualizar") en la pantalla de Android.', { tipo: 'bien', ms: 8000 });
  } catch (e) { aviso(e.message, { tipo: 'mal', ms: 8000 }); } finally { actualizando = false; try { oyente.remove(); } catch {} }
}
async function buscarActualizacion({ avisarSiNoHay = false } = {}) {
  try {
    if (!versionApp) versionApp = (await nativo.info()).version || '';
    const u = await ultimaVersion();
    pintarMenuVersion(u.version);
    if (u.url && compararVersiones(u.version, versionApp) > 0) aviso(`Hay una versión nueva de la app (${u.version}).`, { ms: 0, accion: { texto: 'Actualizar', hacer: () => actualizarApp(u.url, u.version) } });
    else if (avisarSiNoHay) aviso(`Tenés la última versión (${versionApp}).`, { tipo: 'bien' });
  } catch (e) { if (avisarSiNoHay) aviso(`No pude revisar: ${e.message}`, { tipo: 'mal' }); }
}
let ultimaConocida = '';
function pintarMenuVersion(ultima) { if (ultima) ultimaConocida = ultima; if (hojaActual === 'ajustes') pintarAjustes(); }
async function revisarVersion() {
  // Una vez por día, sola: si hay una versión nueva, se avisa (y se actualiza desde el aviso).
  if (Date.now() - guardado.leer('revisado', 0) < 20 * 3600000) { nativo.info().then((i) => { versionApp = i.version || ''; pintarMenuVersion(); }).catch(() => {}); return; }
  guardado.escribir('revisado', Date.now());
  buscarActualizacion();
}
function prepararNativo() {
  document.documentElement.classList.add('nativo');
  nativo.addListener('compartido', (d) => recibirCompartido(d && d.texto));
  nativo.compartidoPendiente().then((d) => { if (d && d.archivos && d.archivos.length) recibirArchivosCompartidos(d); else recibirCompartido(d && d.texto); }).catch(() => {});
  nativo.addListener('compartidoArchivos', (d) => recibirArchivosCompartidos(d));
  nativo.addListener('atajo', (d) => abrirAtajo(d && d.atajo));
  nativo.atajoPendiente().then((d) => abrirAtajo(d && d.atajo)).catch(() => {});
  pedirHuella();
  $('#buscar-pcs').addEventListener('click', () => buscarParaVincular());
  nativo.addListener('atras', () => atras());
  pintarMenuAvisos();
  guardado.escribir('afuera', null); // (de la 1.1.2–1.1.4: Tailscale adentro de la app; ya no se usa)
  revisarVersion();
}

// ---------- Más: lo mismo que en Ajustes de la PC (notas, calendario, rutinas, historial) ----------
// Todo pasa por /api/pc con los mismos pedidos que usa la PC: lo que cambiás acá queda igual allá.
const pedirPC = async (canal, ...args) => (await api('/api/pc', { metodo: 'POST', cuerpo: { canal, args }, espera: 60000 })).dato;
const SUBHOJAS = ['agenda', 'rutinas', 'historial', 'ajustes'];
const errorDe = (e) => (e instanceof SinPC ? 'Tu PC no responde.' : e.message);
const dos = (x) => String(x).padStart(2, '0');
const aLocal = (ms) => { if (!ms) return ''; const d = new Date(ms); return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}T${dos(d.getHours())}:${dos(d.getMinutes())}`; };
const deLocal = (v) => { if (!v) return 0; const t = new Date(v).getTime(); return Number.isFinite(t) ? t : 0; };
const vacio = (texto) => h('li', { class: 'vacio tenue' }, texto);
function abrirLink(url) {
  if (NATIVO && /^https:\/\//i.test(url)) nativo.abrir({ url }).catch(() => window.open(url, '_blank'));
  else window.open(url, '_blank', 'noopener');
}
function fichas(sel, alCambiar) {
  const bs = [...document.querySelectorAll(`${sel} button`)];
  bs.forEach((b) => b.addEventListener('click', () => { bs.forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); }); alCambiar(b.dataset.filtro); }));
}

// Más: lo que no se usa a cada rato. Sin explicaciones: el nombre alcanza.
const itemMas = (ic, t, fn, extra) => h('button', { type: 'button', class: 'mas-item', onclick: fn }, h('span', { class: 'ic', html: svg(ic) }), h('span', { class: 'datos' }, h('b', {}, t), extra ? h('span', {}, extra) : null), h('span', { class: 'flecha', html: svg('atras', 16) }));
function pintarMas() {
  if (soloCelu()) { // sin PC: solo lo que anda en el celular
    $('#mas-lista').replaceChildren(
      h('h3', { class: 'sub' }, 'Hacer'),
      itemMas('bajar', 'Descargar', () => abrirDescargar()),
      ...(NATIVO ? [itemMas('clip', 'Editar un video', () => editarVideoDelTelefono())] : []),
      h('h3', { class: 'sub' }, 'Organizar'),
      itemMas('calendario', 'Recordatorios', () => verRecordatoriosCelu(), recordatoriosCelu().filter((x) => x.cuando > Date.now()).length ? `${recordatoriosCelu().filter((x) => x.cuando > Date.now()).length} pendientes` : ''),
      itemMas('rayo', 'Rutinas', () => irA('rutinas')),
      h('h3', { class: 'sub' }, 'Jarvis'),
      itemMas('ajustes', 'Ajustes', () => irA('ajustes')),
      itemMas('pc', 'Vincular tu PC', () => mostrarVincular('', { volver: true }), 'Si tenés Jarvis en Windows'));
    return;
  }
  $('#mas-lista').replaceChildren(
    h('h3', { class: 'sub' }, 'Hacer'),
    itemMas('bajar', 'Descargar', () => abrirDescargar()),
    itemMas('whatsapp', 'WhatsApp', () => editarWhatsApp()),
    itemMas('subir', 'Subir un archivo a la PC', () => $('#chat-archivo').click()),
    h('h3', { class: 'sub' }, 'Organizar'),
    itemMas('calendario', 'Agenda', () => irA('agenda')),
    itemMas('rayo', 'Rutinas', () => irA('rutinas')),
    itemMas('reloj', 'Historial', () => irA('historial')),
    h('h3', { class: 'sub' }, 'Jarvis'),
    itemMas('ajustes', 'Ajustes', () => irA('ajustes')),
  );
}
pintarMas();
// Recordatorios del celular (sin PC): ver, agregar y borrar.
function verRecordatoriosCelu() {
  const lista = h('ul', { class: 'lista-rec' });
  const pintarLista = () => {
    const l = recordatoriosCelu().filter((x) => x.cuando > Date.now()).sort((a, b) => a.cuando - b.cuando);
    lista.replaceChildren(...(l.length ? l.map((x) => h('li', {}, h('span', { class: 'datos' }, h('b', {}, x.texto), h('span', { class: 'tenue' }, new Date(x.cuando).toLocaleString('es-AR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))),
      h('button', { type: 'button', class: 'icono peligro', 'aria-label': `Borrar "${x.texto}"`, html: svg('cerrar', 18), onclick: () => { guardado.escribir('recordatorios.celu', recordatoriosCelu().filter((y) => y.id !== x.id)); sincronizarAvisos(); pintarLista(); pintarMas(); } })))
      : [h('li', { class: 'tenue' }, 'No hay recordatorios. También se los podés pedir a Jarvis: "recordame sacar la ropa en 20 minutos".')]));
  };
  pintarLista();
  const texto = entrada('', { placeholder: 'Qué te recuerdo', maxlength: '200', 'aria-label': 'Qué te recuerdo' });
  const cuando = entrada('', { type: 'datetime-local', 'aria-label': 'Cuándo' });
  editor('Recordatorios', [lista, h('h3', {}, 'Nuevo'), texto, cuando], [
    { texto: 'Agregar', clase: 'principal', hacer: () => {
      const t = texto.value.trim(); const c = new Date(cuando.value).getTime();
      if (!t) throw new Error('¿Qué te recuerdo?'); if (!(c > Date.now())) throw new Error('Elegí un momento que no haya pasado.');
      const l = recordatoriosCelu(); l.push({ id: `rc|${Date.now().toString(36)}|${c}`, cuando: c, titulo: 'Recordatorio', texto: t, tipo: 'recordatorio' });
      guardado.escribir('recordatorios.celu', l); sincronizarAvisos(); texto.value = ''; cuando.value = ''; pintarLista(); pintarMas(); return false;
    } },
    { texto: 'Cerrar', clase: 'texto', hacer: () => true },
  ]);
}
$('#arch-descargar').innerHTML = `${svg('bajar', 18)}<span>Descargar un video</span>`;
$('#arch-descargar').addEventListener('click', () => abrirDescargar());
document.querySelectorAll('.volver-mas').forEach((b) => { b.innerHTML = svg('atras', 22); b.addEventListener('click', () => irA('mas')); });
document.querySelectorAll('.volver-pc').forEach((b) => { b.innerHTML = svg('atras', 22); b.addEventListener('click', () => irA('pc')); });
$('#h-actualizar').innerHTML = svg('actualizar', 20);

// Hoja para editar (una nota, un evento, una rutina). botones: [{ texto, clase, hacer }]; si hacer devuelve false, queda abierta.
const hojaEd = $('#hoja-ed');
function editor(titulo, cuerpo, botones) {
  $('#ed-titulo').textContent = titulo;
  $('#ed-cuerpo').replaceChildren(...[cuerpo].flat(3).filter(Boolean));
  $('#ed-error').textContent = '';
  $('#ed-botones').replaceChildren(...botones.map((b) => h('button', { type: 'button', class: b.clase || '', onclick: async (ev) => {
    const el = ev.currentTarget; el.disabled = true; $('#ed-error').textContent = '';
    try { if (await b.hacer() !== false) hojaEd.close(); } catch (e) { if (!(e instanceof NoVinculado)) $('#ed-error').textContent = errorDe(e); } finally { el.disabled = false; }
  } }, b.texto)));
  if (!hojaEd.open) hojaEd.showModal();
  hojaEd.scrollTop = 0;
}
const campoEd = (etiqueta, control, nota) => { if (control.setAttribute && !control.getAttribute('aria-label')) control.setAttribute('aria-label', etiqueta); return h('div', { class: 'campo' }, h('span', { class: 'etiqueta' }, etiqueta), control, nota ? h('p', { class: 'tenue' }, nota) : null); };
const entrada = (valor, props = {}) => { const el = h('input', { type: 'text', ...props }); el.value = valor == null ? '' : String(valor); return el; };
const casilla = (valor, texto) => { const c = h('input', { type: 'checkbox' }); c.checked = !!valor; return { c, nodo: h('label', { class: 'casilla' }, c, h('span', {}, texto)) }; };
function elegirDe(valor, opciones, vacioTexto) {
  const ops = opciones.map((o) => (typeof o === 'string' ? { valor: o, nombre: o } : o));
  if (valor && !ops.some((o) => o.valor === valor)) ops.unshift({ valor, nombre: valor });
  const s = h('select', {}, vacioTexto ? h('option', { value: '' }, vacioTexto) : null, ...ops.map((o) => h('option', { value: o.valor }, o.nombre)));
  s.value = valor || '';
  return s;
}

// ----- Notas -----
let notasLista = null; let filtroNotas = 'todas';
async function cargarNotas() {
  try { notasLista = await pedirPC('notas:leer'); } catch (e) { if (!(e instanceof NoVinculado) && !notasLista) $('#lista-notas').replaceChildren(vacio(errorDe(e))); return; }
  pintarNotas();
}
function pintarNotas() {
  if (!notasLista) { $('#lista-notas').replaceChildren(vacio('Cargando…')); return; }
  const q = $('#n-buscar').value.trim().toLowerCase();
  const ns = notasLista.filter((n) => (filtroNotas === 'todas' || (filtroNotas === 'aviso' ? !!n.cuando : !n.cuando)) && (!q || `${n.texto} ${n.titulo || ''} ${n.enlace || ''}`.toLowerCase().includes(q)));
  // Primero lo que todavía tiene que avisar (lo más próximo arriba); después el resto, lo más nuevo arriba.
  const pendiente = (n) => n.cuando && !n.avisada;
  ns.sort((a, b) => (pendiente(b) - pendiente(a)) || (pendiente(a) ? a.cuando - b.cuando : (b.creada || 0) - (a.creada || 0)));
  $('#lista-notas').replaceChildren(...(ns.length ? ns.map((n) => h('li', { class: n.cuando && n.avisada ? 'pasada' : '' },
    h('button', { type: 'button', class: 'abrir', onclick: () => editarNota(n) },
      h('span', { class: 'ic', html: svg(n.cuando ? 'reloj' : 'nota', 20) }),
      h('span', { class: 'datos' }, h('b', { class: 'largo' }, n.texto),
        h('span', {}, [n.cuando ? `${n.avisada ? 'Avisó' : 'Avisa'} ${cuandoNota(n.cuando).replace(/^Hoy/, 'hoy')}` : `Anotada ${cuando(n.creada)}`, n.app ? `en ${n.app}` : '', n.enlace ? 'con link' : '', n.tieneCaptura ? 'con captura' : ''].filter(Boolean).join(' · '))))))
    : [vacio(notasLista.length ? 'Nada con ese filtro.' : 'Sin notas.')]));
  $('#n-borrar-avisadas').hidden = !notasLista.some((n) => n.cuando && n.avisada);
}
function editarNota(n) {
  const texto = h('textarea', { rows: '4', maxlength: '2000' }); texto.value = n.texto;
  const cuandoI = entrada(aLocal(n.cuando), { type: 'datetime-local' });
  const enlace = entrada(n.enlace || '', { type: 'url', placeholder: 'https://…', autocapitalize: 'off', spellcheck: 'false' });
  const extra = [];
  if (n.enlace) extra.push(h('button', { type: 'button', class: 'texto', onclick: () => abrirLink(n.enlace) }, 'Abrir el link'));
  if (n.tieneCaptura) {
    const caja = h('div', { class: 'captura' });
    extra.push(h('button', { type: 'button', class: 'texto', onclick: async (ev) => {
      const b = ev.currentTarget; b.disabled = true;
      try { const src = await pedirPC('notas:captura', n.id); if (src) { caja.replaceChildren(h('img', { src, alt: 'Captura de la pantalla de cuando la anotaste' })); b.hidden = true; } } catch (e) { aviso(errorDe(e), { tipo: 'mal' }); }
      b.disabled = false;
    } }, 'Ver la captura de la pantalla'), caja);
  }
  editor(n.tipo === 'recordatorio' || n.cuando ? 'Recordatorio' : 'Nota', [
    campoEd('Texto', texto),
    campoEd('Avisarme', cuandoI),
    campoEd('Link', enlace),
    n.app || n.titulo ? h('p', { class: 'tenue' }, `Anotada ${cuando(n.creada)}${n.app ? ` en ${n.app}` : ''}${n.titulo ? `: ${n.titulo}` : ''}.`) : null,
    h('div', { class: 'acciones' }, extra),
  ], [
    { texto: 'Guardar', clase: 'principal', hacer: async () => {
      const t = texto.value.trim(); if (!t) throw new Error('La nota no puede quedar vacía.');
      const nueva = await pedirPC('notas:guardar', { id: n.id, cambios: { texto: t, enlace: enlace.value.trim(), cuando: deLocal(cuandoI.value) || null } });
      notasLista = (notasLista || []).map((x) => (x.id === n.id ? nueva : x)); pintarNotas(); aviso('Nota guardada.', { tipo: 'bien' });
    } },
    { texto: 'Borrar', clase: 'peligro', hacer: async () => {
      if (!confirm('¿Borrar esta nota? No se puede deshacer.')) return false;
      await pedirPC('notas:borrar', n.id); notasLista = (notasLista || []).filter((x) => x.id !== n.id); pintarNotas(); aviso('Nota borrada.', { tipo: 'bien' });
    } },
    { texto: 'Cerrar', clase: 'texto', hacer: () => true },
  ]);
}
$('#form-nota').addEventListener('submit', async (e) => {
  e.preventDefault();
  const t = $('#n-texto').value.trim(); if (!t) { $('#n-texto').focus(); return; }
  const b = e.submitter || $('#form-nota button'); b.disabled = true;
  try {
    const c = deLocal($('#n-cuando').value);
    if (c && c < Date.now()) throw new Error('Esa hora ya pasó: elegí una que venga.');
    const n = await pedirPC('notas:crear', { texto: t, cuando: c || undefined });
    $('#n-texto').value = ''; $('#n-cuando').value = '';
    notasLista = [n, ...(notasLista || []).filter((x) => x.id !== n.id)]; pintarNotas(); calDatos = null;
    aviso(c ? `Listo, te aviso ${cuandoNota(c).replace(/^Hoy/, 'hoy')}.` : 'Anotado.', { tipo: 'bien' });
    if (NATIVO && c) sincronizarAvisos();
  } catch (er) { if (!(er instanceof NoVinculado)) aviso(errorDe(er), { tipo: 'mal', ms: 6000 }); }
  b.disabled = false;
});
fichas('#n-filtros', (f) => { filtroNotas = f; pintarNotas(); });
$('#n-buscar').addEventListener('input', () => pintarNotas());
$('#n-borrar-avisadas').addEventListener('click', async (e) => {
  if (!confirm('¿Borrar todas las notas que ya avisaron?')) return;
  const b = e.currentTarget; b.disabled = true;
  try { await pedirPC('notas:borrar-avisadas'); await cargarNotas(); aviso('Listo, las borré.', { tipo: 'bien' }); } catch (er) { aviso(errorDe(er), { tipo: 'mal' }); }
  b.disabled = false;
});

// ----- Calendario -----
let diasCal = 30; let calDatos = null;
const dia0 = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return +d; };
const AVISOS_EV = [['', 'Los de siempre'], ['0', 'A la hora del evento'], ['5', '5 minutos antes'], ['10', '10 minutos antes'], ['15', '15 minutos antes'], ['30', '30 minutos antes'], ['60', '1 hora antes'], ['120', '2 horas antes'], ['1440', '1 día antes']];
async function cargarCalendario({ fuerza = false } = {}) {
  const desde = dia0(Date.now()); const hasta = desde + diasCal * 86400000;
  if (!calDatos) $('#agenda-cel').replaceChildren(h('p', { class: 'tenue' }, 'Cargando…'));
  try {
    if (fuerza) await pedirPC('calendario:actualizar').catch(() => {});
    const [r, ns] = await Promise.all([pedirPC('calendario:rango', { desde, hasta }), pedirPC('notas:leer').catch(() => notasLista || [])]);
    notasLista = ns;
    calDatos = { eventos: r.eventos || [], error: r.error || '', notas: (ns || []).filter((n) => n.cuando && n.cuando >= desde && n.cuando < hasta) };
  } catch (e) { if (!(e instanceof NoVinculado)) $('#c-estado').textContent = errorDe(e); return; }
  pintarCalendario();
}
function pintarCalendario() {
  if (!calDatos) return;
  $('#c-estado').textContent = calDatos.error ? 'Un calendario no respondió.' : '';
  const items = [...calDatos.eventos.map((e) => ({ t: e.todoElDia ? dia0(e.inicio) - 1 : e.inicio, dia: dia0(Math.max(e.inicio, dia0(Date.now()))), e })),
    ...calDatos.notas.map((n) => ({ t: n.cuando, dia: dia0(n.cuando), n }))].filter((x) => !x.e || x.e.fin > Date.now() - 3600000).sort((a, b) => a.dia - b.dia || a.t - b.t);
  const hoy = dia0(Date.now());
  const nombreDia = (d) => (d === hoy ? 'Hoy' : d === hoy + 86400000 ? 'Mañana' : new Date(d).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }));
  const grupos = [];
  for (const x of items) { if (agVista === 'hoy' && x.dia !== hoy) continue; const g = grupos[grupos.length - 1]; if (g && g.dia === x.dia) g.items.push(x); else grupos.push({ dia: x.dia, items: [x] }); }
  $('#agenda-cel').replaceChildren(...(grupos.length ? grupos.map((g) => h('div', { class: 'ag-dia' }, h('h3', {}, nombreDia(g.dia)),
    h('ul', { class: 'lista' }, g.items.map((x) => {
      if (x.n) return h('li', {}, h('button', { type: 'button', class: 'abrir', onclick: () => editarNota(x.n) }, h('span', { class: 'ag-hora' }, hhmm(x.n.cuando)), h('span', { class: 'ag-color nota', html: svg('reloj', 14) }), h('span', { class: 'datos' }, h('b', {}, x.n.texto), h('span', {}, 'Recordatorio'))));
      const e = x.e;
      return h('li', { class: e.silenciado ? 'pasada' : '' }, h('button', { type: 'button', class: 'abrir', onclick: () => verEvento(e) },
        h('span', { class: 'ag-hora' }, e.todoElDia ? 'Todo el día' : hhmm(e.inicio)),
        h('span', { class: 'ag-color', style: `background:${e.color || e.colorCalendario || 'var(--ojo)'}` }),
        h('span', { class: 'datos' }, h('b', {}, e.titulo || '(sin nombre)'), h('span', {}, [e.todoElDia ? '' : `hasta ${hhmm(e.fin)}`, e.lugar, e.calendario || (e.local ? 'Jarvis' : ''), e.silenciado ? 'sin avisos' : ''].filter(Boolean).join(' · ')))));
    }))))
    : [h('p', { class: 'tenue vacio-grande' }, agVista === 'hoy' ? 'Nada para hoy.' : `Nada en los próximos ${diasCal} días.`)]));
  $('#c-mas').hidden = diasCal >= 360 || agVista === 'hoy';
}
const avisoDe = (e) => (e.avisos && e.avisos.length === 1 && e.avisos[0].canal === 'jarvis' ? String(e.avisos[0].antes) : e.avisos && e.avisos.length ? 'propios' : '');
function formEvento(e = null) {
  const base = e ? e.inicio : (Math.ceil(Date.now() / 3600000)) * 3600000;
  const titulo = entrada(e ? e.titulo : '', { maxlength: '200', placeholder: 'Turno, cumpleaños, reunión…' });
  const todo = casilla(e && e.todoElDia, 'Todo el día');
  const fecha = entrada(aLocal(base).slice(0, 10), { type: 'date' });
  const ini = entrada(aLocal(base).slice(11), { type: 'time' });
  const fin = entrada(aLocal(e ? e.fin : base + 3600000).slice(11), { type: 'time' });
  const lugar = entrada(e ? e.lugar : '', { maxlength: '200' });
  const detalle = h('textarea', { rows: '3', maxlength: '1000' }); detalle.value = e ? e.detalle || '' : '';
  const previo = e ? avisoDe(e) : '';
  const avisoS = elegirDe(previo === 'propios' ? 'propios' : previo, [...AVISOS_EV.slice(1).map(([valor, nombre]) => ({ valor, nombre })), ...(previo === 'propios' ? [{ valor: 'propios', nombre: 'Los que tiene (armados en la PC)' }] : [])], AVISOS_EV[0][1]);
  const horas = h('div', { class: 'fila' }, campoEd('Empieza', ini), campoEd('Termina', fin));
  const ver = () => { horas.hidden = todo.c.checked; };
  todo.c.addEventListener('change', ver); ver();
  const leer = () => {
    const t = titulo.value.trim(); if (!t) throw new Error('Falta el nombre del evento.');
    if (!fecha.value) throw new Error('Falta la fecha.');
    let inicio; let finMs;
    if (todo.c.checked) { inicio = deLocal(`${fecha.value}T00:00`); finMs = inicio + 86400000 - 60000; }
    else { inicio = deLocal(`${fecha.value}T${ini.value || '09:00'}`); finMs = deLocal(`${fecha.value}T${fin.value || ini.value || '10:00'}`); if (finMs <= inicio) finMs += 86400000; }
    const datos = { titulo: t, inicio, fin: finMs, todoElDia: todo.c.checked, lugar: lugar.value.trim(), detalle: detalle.value.trim() };
    if (avisoS.value !== 'propios' && avisoS.value !== previo) datos.avisos = avisoS.value === '' ? null : [{ antes: Number(avisoS.value), canal: 'jarvis' }];
    return datos;
  };
  return { nodos: [campoEd('Nombre', titulo), campoEd('Día', fecha), todo.nodo, horas, campoEd('Lugar', lugar), campoEd('Aviso', avisoS), campoEd('Detalle', detalle)], leer };
}
function nuevoEvento() {
  const f = formEvento();
  editor('Nuevo evento', [f.nodos], [
    { texto: 'Guardar', clase: 'principal', hacer: async () => { await pedirPC('calendario:guardar-local', f.leer()); aviso('Evento guardado.', { tipo: 'bien' }); cargarCalendario(); if (NATIVO) sincronizarAvisos(); } },
    { texto: 'Cancelar', clase: 'texto', hacer: () => true },
  ]);
}
function verEvento(e) {
  if (e.local) {
    const f = formEvento(e);
    editor('Evento de Jarvis', f.nodos, [
      { texto: 'Guardar', clase: 'principal', hacer: async () => { const d = f.leer(); await pedirPC('calendario:guardar-local', { ...e, ...d, id: e.id, avisos: d.avisos !== undefined ? d.avisos : e.avisos }); aviso('Evento guardado.', { tipo: 'bien' }); cargarCalendario(); if (NATIVO) sincronizarAvisos(); } },
      { texto: 'Borrar', clase: 'peligro', hacer: async () => { if (!confirm(`¿Borrar "${e.titulo}"?`)) return false; await pedirPC('calendario:borrar-local', e.id); aviso('Evento borrado.', { tipo: 'bien' }); cargarCalendario(); } },
      { texto: 'Cerrar', clase: 'texto', hacer: () => true },
    ]);
    return;
  }
  // De Google o de un enlace iCal: el evento en sí se cambia allá; en Jarvis se le puede cambiar el aviso, silenciarlo u ocultarlo.
  const previo = avisoDe(e);
  const avisoS = elegirDe(previo, [...AVISOS_EV.slice(1).map(([valor, nombre]) => ({ valor, nombre })), ...(previo === 'propios' ? [{ valor: 'propios', nombre: 'Los que tiene (armados en la PC)' }] : [])], AVISOS_EV[0][1]);
  const silenciar = casilla(e.silenciado, 'Que Jarvis no avise de este evento');
  const cuandoTxt = e.todoElDia ? `${new Date(e.inicio).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}, todo el día`
    : `${new Date(e.inicio).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}, de ${hhmm(e.inicio)} a ${hhmm(e.fin)}`;
  editor(e.titulo || 'Evento', [
    h('p', {}, cuandoTxt), e.lugar ? h('p', { class: 'tenue' }, e.lugar) : null,
    h('p', { class: 'tenue' }, `Calendario: ${e.calendario || 'externo'}${e.repite ? ' · se repite' : ''}. El evento se cambia en ${/google/i.test(e.calendario || '') ? 'Google Calendar' : 'su calendario'}; acá, solo cómo te avisa Jarvis.`),
    e.detalle ? h('p', { class: 'ev-detalle' }, e.detalle) : null,
    e.enlace ? h('button', { type: 'button', class: 'texto', onclick: () => abrirLink(e.enlace) }, 'Abrir el link del evento') : null,
    campoEd('Aviso', avisoS), silenciar.nodo,
  ], [
    { texto: 'Guardar', clase: 'principal', hacer: async () => {
      const cambios = { silenciar: silenciar.c.checked };
      if (avisoS.value !== 'propios' && avisoS.value !== previo) cambios.avisos = avisoS.value === '' ? [] : [{ antes: Number(avisoS.value), canal: 'jarvis' }];
      await pedirPC('calendario:cambiar', { id: e.id, cambios }); aviso('Listo.', { tipo: 'bien' }); cargarCalendario(); if (NATIVO) sincronizarAvisos();
    } },
    { texto: 'Ocultar en Jarvis', hacer: async () => { if (!confirm('¿Ocultarlo? Jarvis no lo va a mostrar ni avisar (en tu calendario sigue estando).')) return false; await pedirPC('calendario:cambiar', { id: e.id, cambios: { oculto: true } }); cargarCalendario(); } },
    ...(e.cambiado ? [{ texto: 'Volver al original', hacer: async () => { await pedirPC('calendario:cambiar', { id: e.id, cambios: null }); cargarCalendario(); } }] : []),
    { texto: 'Cerrar', clase: 'texto', hacer: () => true },
  ]);
}
// ----- Agenda: calendario, recordatorios y notas en un solo lugar -----
let agVista = 'hoy';
$('#form-nota button[type=submit]').innerHTML = svg('mas', 22);
function pintarAgenda(cargar) {
  document.querySelectorAll('#ag-vistas [data-vista]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.vista === agVista)));
  $('#ag-cal').hidden = agVista === 'notas'; $('#ag-notas').hidden = agVista !== 'notas';
  if (agVista === 'notas') { pintarNotas(); if (cargar) cargarNotas(); }
  else { pintarCalendario(); if (cargar || !calDatos) cargarCalendario(); }
}
document.querySelectorAll('#ag-vistas [data-vista]').forEach((b) => b.addEventListener('click', () => { agVista = b.dataset.vista; pintarAgenda(true); }));
$('#ag-nuevo').innerHTML = svg('mas', 22);
$('#ag-nuevo').addEventListener('click', () => abrirLista('Agregar', [
  { icono: 'nota', nombre: 'Nota', fn: () => { agVista = 'notas'; pintarAgenda(); $('#n-texto').focus(); } },
  { icono: 'reloj', nombre: 'Recordatorio', fn: () => nuevoRecordatorio() },
  { icono: 'calendario', nombre: 'Evento', fn: () => nuevoEvento() },
]));
function nuevoRecordatorio() {
  const t = h('textarea', { rows: '2', maxlength: '2000', placeholder: 'Qué te recuerdo' });
  const c = entrada(aLocal(Math.ceil(Date.now() / 3600000) * 3600000), { type: 'datetime-local' });
  editor('Recordatorio', [campoEd('Texto', t), campoEd('Cuándo', c)], [
    { texto: 'Guardar', clase: 'principal', hacer: async () => {
      const tx = t.value.trim(); const cu = deLocal(c.value);
      if (!tx) throw new Error('Falta el texto.');
      if (!cu || cu < Date.now()) throw new Error('Elegí una hora que venga.');
      const n = await pedirPC('notas:crear', { texto: tx, cuando: cu });
      notasLista = [n, ...(notasLista || [])]; calDatos = null; pintarAgenda(true);
      aviso(`Te aviso ${cuandoNota(cu).replace(/^Hoy/, 'hoy')}.`, { tipo: 'bien' });
      if (NATIVO) sincronizarAvisos();
    } },
    { texto: 'Cancelar', clase: 'texto', hacer: () => true },
  ]);
  setTimeout(() => t.focus(), 60);
}
$('#c-mas').addEventListener('click', () => { diasCal = Math.min(360, diasCal + 60); cargarCalendario(); });

// ----- Rutinas -----
let rutinasLista = null; let opcionesRutina = null; let opcionesCuando = 0;
const ICONOS_RUTINA = ['juego', 'tele', 'mensaje', 'luz', 'musica', 'casa', 'luna', 'estrella', 'camara', 'auriculares', 'parlante', 'rayo', 'apagar', 'trabajo', 'cafe', 'cama', 'auto', 'pesa', 'pelota', 'libro', 'comida', 'avion', 'campana', 'corazon', 'codigo', 'pincel', 'mic', 'pata', 'personas', 'cohete', 'fuego', 'alarma', 'pc', 'regalo'];
async function cargarRutinas() {
  try { rutinasLista = await pedirPC('rutinas:leer'); } catch (e) { if (!(e instanceof NoVinculado) && !rutinasLista) pintarRutinas(errorDe(e)); return; }
  pintarRutinas();
}
async function opciones() {
  if (opcionesRutina && Date.now() - opcionesCuando < 5 * 60000) return opcionesRutina;
  try { opcionesRutina = await pedirPC('rutinas:opciones'); opcionesCuando = Date.now(); } catch { opcionesRutina = opcionesRutina || { programas: [], juegos: [], salidas: [], teles: [], casa: [], contactos: [], modos: [], servicios: [] }; }
  $('#dl-programas').replaceChildren(...opcionesRutina.programas.map((n) => h('option', { value: n })));
  $('#dl-juegos').replaceChildren(...opcionesRutina.juegos.map((j) => h('option', { value: j.nombre })));
  return opcionesRutina;
}
const primerNombre = (n) => String(n || '').split(',')[0].trim();
function pintarRutinas(sinPC = '') {
  const celu = rutinasCelu();
  const delCelu = celu.map((r) => h('li', {},
    h('button', { type: 'button', class: 'abrir', onclick: () => editarRutinaCelu(JSON.parse(JSON.stringify(r))) },
      h('span', { class: 'ic', html: svg(r.icono || 'celu', 20) }),
      h('span', { class: 'datos' }, h('b', {}, r.nombre || 'Sin nombre'),
        h('span', { class: 'detalle-rutina' }, r.pasos.length ? r.pasos.map(resumenPasoCelu).join(' · ') : 'Sin pasos todavía'))),
    h('button', { type: 'button', class: 'chico principal', onclick: (ev) => correrRutinaCelu(r, ev.currentTarget) }, 'Hacer')));
  const titulo = (t) => h('li', { class: 'r-grupo' }, t);
  if (soloCelu()) { $('#lista-rutinas').replaceChildren(...(celu.length ? delCelu : [vacio('Sin rutinas todavía. Las del celular abren apps, ponen alarmas, arman WhatsApps…')])); return; }
  if (!rutinasLista) { $('#lista-rutinas').replaceChildren(...(celu.length ? [titulo('En este celular'), ...delCelu, titulo('En la PC')] : []), vacio(sinPC || 'Cargando…')); return; }
  $('#lista-rutinas').replaceChildren(...(celu.length ? [titulo('En este celular'), ...delCelu, titulo('En la PC')] : []), ...(rutinasLista.length ? rutinasLista.map((r) => h('li', {},
    h('button', { type: 'button', class: 'abrir', onclick: () => editarRutina(JSON.parse(JSON.stringify(r))) },
      h('span', { class: 'ic', html: svg(r.icono || 'rayo', 20) }),
      h('span', { class: 'datos' }, h('b', {}, primerNombre(r.nombre) || 'Sin nombre'),
        h('span', { class: 'detalle-rutina' }, r.pasos.length ? r.pasos.map(resumenPaso).join(' · ') : 'Sin pasos todavía'),
        (r.disparadores || []).length || r.rapida ? h('span', {}, [...(r.disparadores || []).map(resumenDisparador), r.rapida ? 'botón en el notch' : ''].filter(Boolean).join(' · ')) : null)),
    h('button', { type: 'button', class: 'chico principal', onclick: (ev) => accion({ tipo: 'rutina', id: r.id }, ev.currentTarget) }, 'Hacer')))
    : [vacio('Sin rutinas todavía.')]));
}
// Qué hace cada paso, en pocas palabras ("Abrir un programa: Discord").
function resumenPaso(p) {
  const d = PASOS[p.tipo];
  if (!d) return p.tipo || 'Paso';
  const v = d[1].map(([k]) => p[k]).find((x) => x !== undefined && x !== null && String(x).trim() !== '');
  return v !== undefined ? `${d[0]}: ${Array.isArray(v) ? v.join(', ') : v}` : d[0];
}
function resumenDisparador(d) {
  const dias = (x) => (!x || !x.length || x.length === 7 ? 'todos los días' : DIAS_CORTOS.filter(([n]) => x.includes(n)).map(([, l]) => l).join(' '));
  if (d.tipo === 'hora') return `Sola a las ${d.hora || '?'}, ${dias(d.dias)}`;
  if (d.tipo === 'juego') return `Sola al abrir ${d.juego || 'un juego'}`;
  if (d.tipo === 'programa') return `Sola al abrir ${d.proceso || 'un programa'}`;
  if (d.tipo === 'audio') return `Sola al conectar ${d.salida || 'audio'}`;
  if (d.tipo === 'llegar') return 'Sola al llegar a casa';
  if (d.tipo === 'inicio') return 'Sola al prender la PC';
  return '';
}
const contactosRutina = (o) => [{ valor: 'yo', nombre: 'A mí (mi propio WhatsApp)' }, ...o.contactos];
// Los mismos pasos que en la PC (Ajustes → Rutinas). Cada campo: [clave, tipo, texto de ayuda u opciones].
const PASOS = {
  juego: ['Abrir un juego (Steam)', [['juego', 'texto', 'Counter-Strike 2', 'dl-juegos']]],
  abrir: ['Abrir un programa', [['programa', 'texto', 'Discord', 'dl-programas']]],
  cerrar: ['Cerrar un programa', [['proceso', 'texto', 'Discord.exe']]],
  salida_audio: ['Cambiar salida de audio', [['salida', 'elegir', (o) => o.salidas, 'Qué salida…']]],
  volumen: ['Volumen de la PC', [['nivel', 'numero', '0 a 100', 0, 100]]],
  tele: ['Controlar una tele', [['tele', 'elegir', (o) => o.teles, 'Qué tele…'], ['accion', 'elegir', () => ['prender', 'apagar', 'pausar', 'reanudar', 'detener', 'volumen', 'silenciar', 'sonido'], 'Qué hacer…'], ['valor', 'texto', 'Volumen (0 a 100)']]],
  reproducir: ['Enviar algo a la tele', [['tele', 'elegir', (o) => o.teles, 'Qué tele…'], ['origen', 'texto', 'Ruta de un video o una URL']]],
  casa: ['Luces y casa', [['dispositivo', 'elegir', (o) => o.casa, 'Qué dispositivo…'], ['accion', 'elegir', () => ['prender', 'apagar', 'alternar', 'brillo'], 'Qué hacer…'], ['valor', 'texto', 'Brillo (0 a 100)']]],
  whatsapp: ['Mandar un WhatsApp', [['contacto', 'elegir', contactosRutina, 'A quién…'], ['mensaje', 'texto', 'Mensaje']]],
  foto_whatsapp: ['Mandar foto de la webcam', [['contacto', 'elegir', contactosRutina, 'A quién…'], ['epigrafe', 'texto', 'Texto (opcional)']]],
  audio_whatsapp: ['Grabar y mandar nota de voz', [['contacto', 'elegir', contactosRutina, 'A quién…'], ['segundos', 'numero', 'Segundos (8)', 2, 60]]],
  decir: ['Que Jarvis diga algo', [['texto', 'texto', 'Modo juego activado.']]],
  esperar: ['Esperar', [['segundos', 'numero', 'Segundos', 1, 120]]],
  modo: ['Cambiar modo de Jarvis', [['modo', 'elegir', (o) => o.modos.map((m) => ({ valor: m.id, nombre: m.nombre })), 'Qué modo…']]],
  ver: ['Abrir una serie, película o video', [['titulo', 'texto', 'Qué ver'], ['servicio', 'elegir', (o) => o.servicios.map((s) => ({ valor: s.id, nombre: s.nombre })), 'Donde esté'], ['dispositivo', 'texto', 'En la PC (o el nombre de una tele)']]],
  musica: ['Reproducir música', [['busqueda', 'texto', 'Canción, álbum, género… (vacío = "poné música")']]],
  pedido: ['Pedirle algo a Jarvis', [['texto', 'texto', 'Lo que le dirías: "poné música tranquila"']]],
};
function camposPaso(p, o) {
  const def = PASOS[p.tipo];
  if (!def) return [h('p', { class: 'tenue' }, `Paso "${p.tipo}": se cambia en la PC. Queda como está.`)];
  return def[1].map(([k, tipo, ayuda, extra, max]) => {
    if (tipo === 'elegir') { const s = elegirDe(p[k] == null ? '' : String(p[k]), ayuda(o), extra); s.setAttribute('aria-label', extra.replace('…', '')); s.addEventListener('change', () => { if (s.value) p[k] = s.value; else delete p[k]; }); return s; }
    const el = entrada(p[k], tipo === 'numero' ? { type: 'number', inputmode: 'numeric', min: String(ayuda === '0 a 100' ? 0 : extra), max: String(max), placeholder: ayuda, 'aria-label': ayuda } : { placeholder: ayuda, 'aria-label': ayuda, ...(extra ? { list: extra } : {}) });
    el.addEventListener('input', () => {
      const v = el.value.trim();
      if (!v) delete p[k]; else p[k] = tipo === 'numero' ? Number(v) : el.value;
      if (k === 'juego') { const j = o.juegos.find((x) => x.nombre.toLowerCase() === v.toLowerCase()); if (j) p.appid = j.id; else delete p.appid; }
    });
    return el;
  });
}
async function guardarRutina(r, { borrar = false } = {}) {
  const actuales = await pedirPC('rutinas:leer'); // la última versión de la PC: así no se pisa lo que cambiaste allá
  const i = actuales.findIndex((x) => x.id === r.id);
  if (borrar) { if (i >= 0) actuales.splice(i, 1); } else if (i >= 0) actuales[i] = r; else actuales.push(r);
  rutinasLista = await pedirPC('rutinas:guardar', actuales);
  pintarRutinas();
}
async function editarRutina(r, nueva = false) {
  const o = await opciones();
  const nombre = entrada(r.nombre, { maxlength: '80', placeholder: 'Modo juego' });
  const frases = entrada((r.activadores || []).join(', '), { placeholder: 'avisale que juego, decile que juego' });
  const rapida = casilla(r.rapida, 'Mostrarla como botón en el notch de la PC');
  const iconos = h('div', { class: 'iconos-r', role: 'radiogroup', 'aria-label': 'Ícono' });
  const pintarIconos = () => iconos.replaceChildren(...ICONOS_RUTINA.map((n) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(n === r.icono), 'aria-label': n, class: n === r.icono ? 'on' : '', html: svg(n, 20), onclick: () => { r.icono = n; pintarIconos(); } })));
  pintarIconos();
  const pasos = h('ol', { class: 'pasos-r' });
  const pintarPasos = () => pasos.replaceChildren(...(r.pasos.length ? r.pasos.map((p, i) => {
    const tipo = h('select', { 'aria-label': `Qué hace el paso ${i + 1}` }, ...(PASOS[p.tipo] ? [] : [h('option', { value: p.tipo }, 'Otro (se cambia en la PC)')]), ...Object.entries(PASOS).map(([id, d]) => h('option', { value: id }, d[0])));
    tipo.value = p.tipo;
    tipo.addEventListener('change', () => { r.pasos[i] = { tipo: tipo.value }; pintarPasos(); });
    const mover = (d) => { const [x] = r.pasos.splice(i, 1); r.pasos.splice(i + d, 0, x); pintarPasos(); };
    return h('li', { class: 'paso-r' },
      h('div', { class: 'fila' }, h('b', { class: 'n' }, `${i + 1}.`), tipo,
        h('button', { type: 'button', class: 'icono', 'aria-label': 'Subir', html: svg('arriba', 18), disabled: i === 0, onclick: () => mover(-1) }),
        h('button', { type: 'button', class: 'icono', 'aria-label': 'Bajar', html: svg('abajo', 18), disabled: i === r.pasos.length - 1, onclick: () => mover(1) }),
        h('button', { type: 'button', class: 'icono peligro', 'aria-label': `Quitar el paso ${i + 1}`, html: svg('cerrar', 18), onclick: () => { r.pasos.splice(i, 1); pintarPasos(); } })),
      h('div', { class: 'campos-paso' }, camposPaso(p, o)));
  }) : [h('li', { class: 'tenue' }, 'Todavía no hace nada: agregale un paso.')]));
  pintarPasos();
  const leer = () => {
    r.nombre = nombre.value.trim(); if (!r.nombre) throw new Error('Ponele un nombre: así se la pedís a Jarvis por voz.');
    r.activadores = frases.value.split(',').map((x) => x.trim()).filter(Boolean); r.rapida = rapida.c.checked;
    return r;
  };
  editor(nueva ? 'Nueva rutina' : primerNombre(r.nombre) || 'Rutina', [
    campoEd('Nombre', nombre), campoEd('Ícono', iconos),
    campoEd('Otras frases', frases, 'Separadas por coma.'), rapida.nodo,
    h('h3', {}, 'Cuándo se hace sola'), editorDisparadores(r, o),
    h('h3', {}, 'Pasos'), pasos,
    h('button', { type: 'button', class: 'ancho', onclick: () => { r.pasos.push({ tipo: 'abrir' }); pintarPasos(); setTimeout(() => pasos.lastElementChild.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); } }, 'Agregar paso'),
  ], [
    { texto: 'Guardar', clase: 'principal', hacer: async () => { await guardarRutina(leer()); aviso('Rutina guardada.', { tipo: 'bien' }); } },
    { texto: 'Probar', hacer: async () => { await guardarRutina(leer()); const res = await pedirPC('rutina:ejecutar', r.id); $('#ed-error').textContent = ''; aviso(res.ok ? 'Salió todo bien.' : res.errores.join(' · '), { tipo: res.ok ? 'bien' : 'mal', ms: 6000 }); return false; } },
    ...(nueva ? [] : [{ texto: 'Eliminar', clase: 'peligro', hacer: async () => { if (!confirm(`¿Eliminar "${primerNombre(r.nombre)}"? No se puede deshacer.`)) return false; await guardarRutina(r, { borrar: true }); aviso('Rutina eliminada.', { tipo: 'bien' }); } }]),
    { texto: 'Cerrar', clase: 'texto', hacer: () => true },
  ]);
}
// "Nueva rutina": primero, dónde corre. Las del celular andan sin la PC (y pueden pedirle cosas a la PC si está).
$('#r-nueva').addEventListener('click', () => (soloCelu() ? editarRutinaCelu({ id: `rc_${Date.now().toString(36)}`, nombre: '', icono: 'celu', pasos: [] }, true) : abrirLista('¿Dónde corre?', [
  { icono: 'pc', nombre: 'En la PC (programas, teles, luces, WhatsApp desde la PC…)', fn: () => editarRutina({ id: `rutina_${Date.now().toString(36)}`, nombre: '', icono: 'estrella', rapida: true, pasos: [] }, true) },
  { icono: 'celu', nombre: 'En este celular (apps, alarmas, llamadas; anda sin la PC)', fn: () => editarRutinaCelu({ id: `rc_${Date.now().toString(36)}`, nombre: '', icono: 'celu', pasos: [] }, true) },
])));

// ---------- Rutinas del celular ----------
// Viven en el celular y corren acá: abrir apps y links, armar un WhatsApp, llamar, alarmas, temporizadores, hablar.
// Si un paso es "de la PC" (una rutina o un pedido) y la PC no contesta, queda en la fila y sale cuando vuelva.
function rutinasCelu() { const l = guardado.leer('rutinas.celu', []); return Array.isArray(l) ? l : []; }
const guardarRutinasCelu = (l) => { guardado.escribir('rutinas.celu', l); pintarRutinas(); if (hojaActual === 'inicio') pintarInicio(); };
let appsCelu = null;
async function cargarAppsCelu() {
  if (appsCelu || !NATIVO) return appsCelu || [];
  try { appsCelu = ((await nativo.apps()).apps || []).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')); } catch { appsCelu = []; }
  let dl = $('#dl-apps'); if (!dl) { dl = h('datalist', { id: 'dl-apps' }); document.body.append(dl); }
  dl.replaceChildren(...appsCelu.map((a) => h('option', { value: a.nombre })));
  return appsCelu;
}
const PASOS_CELU = {
  app: ['Abrir una app', [['app', 'texto', 'Spotify, Maps, Uber…', 'dl-apps']]],
  link: ['Abrir un link', [['url', 'texto', 'https://…']]],
  whatsapp: ['Armar un WhatsApp (lo mandás vos)', [['numero', 'texto', 'Número con código de país (vacío = elegís en WhatsApp)'], ['mensaje', 'texto', 'Mensaje']]],
  llamar: ['Llamar', [['numero', 'texto', 'Número']]],
  alarma: ['Poner una alarma', [['hora', 'texto', 'Hora (07:30)'], ['texto', 'texto', 'Nombre (opcional)']]],
  temporizador: ['Temporizador', [['minutos', 'numero', 'Minutos', 1, 1440]]],
  decir: ['Que el celular diga algo', [['texto', 'texto', 'Buenos días, Joaquín.']]],
  esperar: ['Esperar', [['segundos', 'numero', 'Segundos', 1, 120]]],
  rutina_pc: ['Hacer una rutina de la PC', [['rutina', 'elegir', () => (rutinasLista || []).map((r) => ({ valor: r.id, nombre: primerNombre(r.nombre) })), 'Cuál…']]],
  pedido_pc: ['Pedirle algo a Jarvis en la PC', [['texto', 'texto', '"Poné música tranquila"']]],
};
function resumenPasoCelu(p) {
  const d = PASOS_CELU[p.tipo]; if (!d) return p.tipo || 'Paso';
  if (p.tipo === 'rutina_pc') { const r = (rutinasLista || []).find((x) => x.id === p.rutina); return `${d[0]}: ${r ? primerNombre(r.nombre) : '?'}`; }
  const v = d[1].map(([k]) => p[k]).find((x) => x !== undefined && x !== null && String(x).trim() !== '');
  return v !== undefined ? `${d[0]}: ${v}` : d[0];
}
const abrirEnlace = async (url) => { if (NATIVO) await nativo.abrir({ url }); else window.open(url, '_blank', 'noopener'); };
const soloDigitos = (n) => String(n || '').replace(/[^\d+]/g, '');
async function pasoCelu(p) {
  switch (p.tipo) {
    case 'app': {
      if (!NATIVO) throw new Error('Abrir apps anda en la app de Android.');
      const lista = await cargarAppsCelu(); const q = String(p.app || '').trim().toLowerCase();
      const a = lista.find((x) => x.paquete === p.paquete) || lista.find((x) => x.nombre.toLowerCase() === q) || lista.find((x) => x.nombre.toLowerCase().includes(q));
      if (!q || !a) throw new Error(`No encontré la app "${p.app || ''}".`);
      await nativo.abrirApp({ paquete: a.paquete }); return `Abrí ${a.nombre}`;
    }
    case 'link': { const u = String(p.url || '').trim(); if (!/^https:\/\//.test(u)) throw new Error('El link tiene que empezar con https://'); await abrirEnlace(u); return 'Abrí el link'; }
    case 'whatsapp': { const n = soloDigitos(p.numero).replace(/^\+/, ''); await abrirEnlace(`https://wa.me/${n}${p.mensaje ? `?text=${encodeURIComponent(p.mensaje)}` : ''}`); return 'Armé el WhatsApp'; }
    case 'llamar': { const n = soloDigitos(p.numero); if (!n) throw new Error('¿A qué número llamo?'); await abrirEnlace(`tel:${n}`); return `Llamando a ${n}`; }
    case 'alarma': {
      const m = /^(\d{1,2})(?::(\d{2}))?$/.exec(String(p.hora || '').trim()); if (!m) throw new Error('Poné la hora como 07:30.');
      if (!NATIVO) throw new Error('Las alarmas andan en la app de Android.');
      await nativo.alarma({ hora: Math.min(23, Number(m[1])), minutos: Math.min(59, Number(m[2] || 0)), texto: p.texto || '' }); return `Alarma a las ${m[1]}:${m[2] || '00'}`;
    }
    case 'temporizador': { const min = Number(p.minutos); if (!(min > 0)) throw new Error('¿Cuántos minutos?'); if (!NATIVO) throw new Error('El temporizador anda en la app de Android.'); await nativo.alarma({ segundos: Math.round(min * 60) }); return `Temporizador de ${min} min`; }
    case 'decir': leerEnVozAlta(String(p.texto || '')); return 'Dicho';
    case 'esperar': await new Promise((ok) => setTimeout(ok, Math.min(120, Math.max(1, Number(p.segundos) || 1)) * 1000)); return '';
    case 'rutina_pc': {
      if (soloCelu()) throw new Error('Esa rutina es de la PC: vinculá una en Ajustes.');
      if (!p.rutina) throw new Error('Elegí qué rutina de la PC.');
      try { const r = await api('/api/accion', { metodo: 'POST', cuerpo: { tipo: 'rutina', id: p.rutina }, espera: 120000 }); return r.texto || 'La PC hizo la rutina'; }
      catch (e) { if (e instanceof SinPC) { encolar({ tipo: 'accion', pedido: { tipo: 'rutina', id: p.rutina }, titulo: resumenPasoCelu(p) }, { silencioso: true }); return 'La PC no está: la rutina sale cuando vuelva'; } throw e; }
    }
    case 'pedido_pc': {
      if (soloCelu()) throw new Error('Eso lo hace la PC: vinculá una en Ajustes.');
      const t = String(p.texto || '').trim(); if (!t) throw new Error('¿Qué le pido a la PC?');
      try { const r = await api('/api/texto', { metodo: 'POST', cuerpo: { texto: t }, espera: 120000 }); return r.texto || 'Listo'; }
      catch (e) { if (e instanceof SinPC) { encolar({ tipo: 'texto', texto: t, titulo: t }, { silencioso: true }); return 'La PC no está: se lo pido cuando vuelva'; } throw e; }
    }
    default: throw new Error(`Paso desconocido: ${p.tipo}`);
  }
}
async function correrRutinaCelu(r, boton) {
  if (boton) boton.disabled = true;
  fase('pensando');
  const hechos = []; const errores = [];
  try {
    for (const p of r.pasos) { try { const x = await pasoCelu(p); if (x) hechos.push(x); } catch (e) { errores.push(e.message); } }
  } finally { if (boton) boton.disabled = false; }
  fase(errores.length ? 'error' : 'ok', 1400);
  aviso(errores.length ? `${r.nombre}: ${errores.join(' · ')}` : `${r.nombre}: listo.${hechos.some((x) => /cuando vuelva/.test(x)) ? ' Lo de la PC sale cuando vuelva.' : ''}`, { tipo: errores.length ? 'mal' : 'bien', ms: 6000 });
  return { ok: !errores.length, errores };
}
async function editarRutinaCelu(r, nueva = false) {
  cargarAppsCelu();
  if (!rutinasLista) cargarRutinas().catch(() => {});
  const nombre = entrada(r.nombre, { maxlength: '80', placeholder: 'Me voy a dormir' });
  const iconos = h('div', { class: 'iconos-r', role: 'radiogroup', 'aria-label': 'Ícono' });
  const pintarIconos = () => iconos.replaceChildren(...['celu', ...ICONOS_RUTINA].map((n) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(n === r.icono), 'aria-label': n, class: n === r.icono ? 'on' : '', html: svg(n, 20), onclick: () => { r.icono = n; pintarIconos(); } })));
  pintarIconos();
  const pasos = h('ol', { class: 'pasos-r' });
  const campos = (p) => PASOS_CELU[p.tipo][1].map(([k, tipo, ayuda, extra, max]) => {
    if (tipo === 'elegir') { const sel = elegirDe(p[k] == null ? '' : String(p[k]), ayuda(), extra); sel.addEventListener('change', () => { if (sel.value) p[k] = sel.value; else delete p[k]; }); return sel; }
    const el = entrada(p[k], tipo === 'numero' ? { type: 'number', inputmode: 'numeric', min: String(extra), max: String(max), placeholder: ayuda, 'aria-label': ayuda } : { placeholder: ayuda, 'aria-label': ayuda, ...(extra ? { list: extra } : {}), ...(k === 'numero' ? { inputmode: 'tel' } : {}) });
    el.addEventListener('input', () => {
      const v = el.value.trim();
      if (!v) delete p[k]; else p[k] = tipo === 'numero' ? Number(v) : el.value;
      if (k === 'app') { const a = (appsCelu || []).find((x) => x.nombre.toLowerCase() === v.toLowerCase()); if (a) p.paquete = a.paquete; else delete p.paquete; }
    });
    return el;
  });
  const pintarPasos = () => pasos.replaceChildren(...(r.pasos.length ? r.pasos.map((p, i) => {
    const tipo = h('select', { 'aria-label': `Qué hace el paso ${i + 1}` }, ...Object.entries(PASOS_CELU).map(([id, d]) => h('option', { value: id }, d[0])));
    tipo.value = p.tipo;
    tipo.addEventListener('change', () => { r.pasos[i] = { tipo: tipo.value }; pintarPasos(); });
    const mover = (d) => { const [x] = r.pasos.splice(i, 1); r.pasos.splice(i + d, 0, x); pintarPasos(); };
    return h('li', { class: 'paso-r' },
      h('div', { class: 'fila' }, h('b', { class: 'n' }, `${i + 1}.`), tipo,
        h('button', { type: 'button', class: 'icono', 'aria-label': 'Subir', html: svg('arriba', 18), disabled: i === 0, onclick: () => mover(-1) }),
        h('button', { type: 'button', class: 'icono', 'aria-label': 'Bajar', html: svg('abajo', 18), disabled: i === r.pasos.length - 1, onclick: () => mover(1) }),
        h('button', { type: 'button', class: 'icono peligro', 'aria-label': `Quitar el paso ${i + 1}`, html: svg('cerrar', 18), onclick: () => { r.pasos.splice(i, 1); pintarPasos(); } })),
      h('div', { class: 'campos-paso' }, campos(p)));
  }) : [h('li', { class: 'tenue' }, 'Todavía no hace nada: agregale un paso.')]));
  pintarPasos();
  const leer = () => { r.nombre = nombre.value.trim(); if (!r.nombre) throw new Error('Ponele un nombre.'); return r; };
  const guardar = (borrar = false) => { const l = rutinasCelu(); const i = l.findIndex((x) => x.id === r.id); if (borrar) { if (i >= 0) l.splice(i, 1); } else if (i >= 0) l[i] = r; else l.push(r); guardarRutinasCelu(l); };
  editor(nueva ? 'Nueva rutina del celular' : r.nombre || 'Rutina', [
    h('p', { class: 'tenue' }, 'Corre en este celular y anda sin la PC. Lo que abre otra app (WhatsApp, una llamada, un link) conviene dejarlo al final: Jarvis queda atrás.'),
    campoEd('Nombre', nombre), campoEd('Ícono', iconos),
    h('h3', {}, 'Pasos'), pasos,
    h('button', { type: 'button', class: 'ancho', onclick: () => { r.pasos.push({ tipo: 'app' }); pintarPasos(); setTimeout(() => pasos.lastElementChild.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30); } }, 'Agregar paso'),
  ], [
    { texto: 'Guardar', clase: 'principal', hacer: async () => { leer(); guardar(); aviso('Rutina guardada.', { tipo: 'bien' }); } },
    { texto: 'Probar', hacer: async () => { leer(); guardar(); await correrRutinaCelu(r); return false; } },
    ...(nueva ? [] : [{ texto: 'Eliminar', clase: 'peligro', hacer: async () => { if (!confirm(`¿Eliminar "${r.nombre}"? No se puede deshacer.`)) return false; guardar(true); aviso('Rutina eliminada.', { tipo: 'bien' }); } }]),
    { texto: 'Cerrar', clase: 'texto', hacer: () => true },
  ]);
}

// ----- Historial -----
let historialLista = null; let filtroHist = 'todos';
const ORIGENES = { voz: 'por voz', texto: 'escrito', click: 'con un click', aviso: 'por su cuenta', celular: 'desde el celular' };
async function cargarHistorial() {
  try { historialLista = await pedirPC('historial:leer'); } catch (e) { if (!(e instanceof NoVinculado) && !historialLista) $('#lista-historial').replaceChildren(vacio(errorDe(e))); return; }
  pintarHistorial();
}
function pintarHistorial() {
  if (!historialLista) { $('#lista-historial').replaceChildren(vacio('Cargando…')); return; }
  const q = $('#h-buscar').value.trim().toLowerCase();
  const l = historialLista.filter((x) => (filtroHist === 'todos' || (filtroHist === 'error' ? x.ok === false : x.origen === 'celular')) && (!q || `${x.dicho} ${x.respuesta}`.toLowerCase().includes(q)));
  $('#lista-historial').replaceChildren(...(l.length ? l.map((x) => h('li', { class: x.ok === false ? 'mal' : '' },
    h('span', { class: `punto${x.ok === false ? ' mal' : ''}`, 'aria-label': x.ok === false ? 'Con error' : 'Bien' }),
    h('div', { class: 'datos' },
      h('b', { class: 'largo' }, x.dicho || '(sin texto)'),
      h('span', {}, [cuandoNota(x.cuando).replace(/^Hoy/, 'hoy'), ORIGENES[x.origen] || x.origen, x.ms ? `${(x.ms / 1000).toFixed(1).replace('.', ',')} s` : ''].filter(Boolean).join(' · ')),
      x.respuesta ? h('p', { class: 'h-resp' }, x.respuesta) : null,
      h('details', {}, h('summary', {}, (x.detalle || []).length ? `Ver detalle (${x.detalle.length})` : 'Más'),
        (x.detalle || []).length ? h('ol', {}, x.detalle.map((d) => h('li', { class: d.error ? 'mal' : '' }, h('time', {}, `+${(d.t / 1000).toFixed(2)} s`), ' ', d.texto))) : null,
        h('div', { class: 'fila' }, ...botonesHistorial(x)),
        h('button', { type: 'button', class: 'texto peligro', onclick: async (ev) => {
          const b = ev.currentTarget; b.disabled = true;
          try { await pedirPC('historial:borrar', x.id); historialLista = historialLista.filter((y) => y.id !== x.id); pintarHistorial(); } catch (e) { aviso(errorDe(e), { tipo: 'mal' }); b.disabled = false; }
        } }, 'Borrar esta línea')))))
    : [vacio(historialLista.length ? 'Nada con ese filtro.' : 'Todavía no hay nada en el historial.')]));
}
fichas('#h-filtros', (f) => { filtroHist = f; pintarHistorial(); });
$('#h-buscar').addEventListener('input', () => pintarHistorial());
$('#h-actualizar').addEventListener('click', () => cargarHistorial());
$('#h-limpiar').addEventListener('click', async (e) => {
  if (!confirm('¿Borrar todo el historial? No se puede deshacer.')) return;
  const b = e.currentTarget; b.disabled = true;
  try { await pedirPC('historial:limpiar'); historialLista = []; pintarHistorial(); } catch (er) { aviso(errorDe(er), { tipo: 'mal' }); }
  b.disabled = false;
});

// ---------- Cola sin conexión: lo que pediste con la PC apagada se manda solo cuando vuelve ----------
// Solo lo que tiene sentido hacer más tarde (un pedido escrito, una rutina, una nota, un WhatsApp). Vence a las 12 horas.
const ENCOLABLES = new Set(['rutina', 'nota', 'whatsapp', 'modo', 'musica']);
let cola = (guardado.leer('cola', []) || []).filter((x) => Date.now() - x.t < 12 * 3600000);
let mandandoCola = false;
function describirPedido(p) {
  if (p.tipo === 'rutina') { const r = ((estado && estado.rutinas) || []).find((x) => x.id === p.id); return `Rutina ${r ? primerNombre(r.nombre) : ''}`.trim(); }
  if (p.tipo === 'nota') return `Nota: ${p.texto || ''}`;
  if (p.tipo === 'whatsapp') return `WhatsApp a ${p.contacto || 'vos'}`;
  if (p.tipo === 'modo') return `Modo ${p.modo}`;
  return p.tipo;
}
function encolar(x, { silencioso = false } = {}) {
  if (soloCelu()) { aviso('Para eso hace falta tu PC: vinculala en Ajustes.', { ms: 7000 }); return; }
  cola.push({ ...x, id: `q${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, t: Date.now() });
  cola = cola.slice(-30);
  guardado.escribir('cola', cola);
  if (!silencioso) aviso(`Tu PC no responde: guardé "${x.titulo}" y lo mando apenas vuelva.`, { ms: 6000, accion: { texto: 'Deshacer', hacer: () => { cola.pop(); guardado.escribir('cola', cola); aviso(''); pintarAjustesSiHace(); } } });
  pintarAjustesSiHace();
}
async function mandarCola() {
  if (mandandoCola || !cola.length) return;
  mandandoCola = true;
  let hechos = 0;
  try {
    while (cola.length) {
      const x = cola[0];
      if (Date.now() - x.t > 12 * 3600000) { cola.shift(); continue; }
      try {
        if (x.tipo === 'texto') { const r = await api('/api/texto', { metodo: 'POST', cuerpo: { texto: x.texto }, espera: 120000 }); sumar('jarvis', `(Lo que pediste antes: "${x.texto}") ${r.texto || 'Listo.'}`); }
        else if (x.tipo === 'descarga') await api('/api/descargas', { metodo: 'POST', cuerpo: { url: x.url, modo: x.modo, calidad: guardado.leer('descarga.calidad', '1080'), para: 'pc' } });
        else await api('/api/accion', { metodo: 'POST', cuerpo: x.pedido, espera: 120000 });
        hechos++;
      } catch (e) {
        if (e instanceof SinPC || e instanceof NoVinculado) break; // se sigue la próxima vez
        sumar('error', `No pude hacer "${x.titulo}": ${e.message}`);
      }
      cola.shift(); guardado.escribir('cola', cola);
    }
  } finally { mandandoCola = false; guardado.escribir('cola', cola); pintarAjustesSiHace(); }
  if (hechos) aviso(hechos === 1 ? 'Volvió la PC: hice lo que habías pedido.' : `Volvió la PC: hice los ${hechos} pedidos que habías dejado.`, { tipo: 'bien', ms: 5000 });
}

// ---------- Presencia: ¿el celular está en la Wi-Fi de casa? (para las rutinas "al llegar a casa") ----------
let presenciaMandada = { enCasa: null, t: 0 };
function contarPresencia() {
  const enCasa = !modoAfuera;
  if (presenciaMandada.enCasa === enCasa && Date.now() - presenciaMandada.t < 10 * 60000) return;
  presenciaMandada = { enCasa, t: Date.now() };
  api('/api/presencia', { metodo: 'POST', cuerpo: { enCasa }, espera: 8000 }).catch(() => {});
}

// ---------- Archivos de la PC (carpetas compartidas): ver, bajar, subir y abrir en la PC ----------
let pcc = { carpetas: null, c: guardado.leer('pcc.c', ''), r: guardado.leer('pcc.r', ''), lista: null, error: '' };
function irACarpetas() { donde = 'carpetas'; guardado.escribir('archivos.donde', donde); irA('archivos'); }
function irAJarvis() { donde = 'pc'; filtro = 'todo'; irA('archivos'); }
const unir = (...p) => p.filter(Boolean).join('/');
async function cargarCarpetaPC() {
  try {
    if (!pcc.carpetas) pcc.carpetas = (await api('/api/pc-archivos')).carpetas || [];
    if (pcc.c && !pcc.carpetas.some((x) => x.id === pcc.c)) { pcc.c = ''; pcc.r = ''; }
    pcc.error = '';
    pcc.lista = pcc.c ? await api(`/api/pc-archivos/lista?c=${encodeURIComponent(pcc.c)}&r=${encodeURIComponent(pcc.r)}`) : null;
  } catch (e) {
    if (e instanceof NoVinculado) return;
    pcc.error = e instanceof SinPC ? 'Tu PC no responde: las carpetas se ven con la PC prendida.' : e.message;
    if (/no existe/i.test(e.message)) { pcc.r = ''; }
  }
  pintarCarpetaPC();
}
function entrarPC(c, r = '') { pcc.c = c; pcc.r = r; pcc.lista = null; pcc.elegidos = null; pcc.buscar = ''; pcc.buscando = false; $('#pcc-buscar').value = ''; window.scrollTo(0, 0); guardado.escribir('pcc.c', c); guardado.escribir('pcc.r', r); pintarCarpetaPC(); cargarCarpetaPC(); }
const ICONO_EXT = (n) => (/\.(mp4|mkv|webm|mov|avi)$/i.test(n) ? 'clip' : /\.(mp3|m4a|wav|flac|ogg|opus|aac)$/i.test(n) ? 'musica' : /\.(jpe?g|png|gif|webp|heic|bmp)$/i.test(n) ? 'camara' : 'nota');
// Tipo de archivo por la extensión (para los filtros y el ícono).
const TIPO_EXT = (n) => (/\.(jpe?g|png|gif|webp|heic|heif|bmp|avif|tiff?)$/i.test(n) ? 'foto' : /\.(mp4|mkv|webm|mov|avi|m4v|wmv|flv)$/i.test(n) ? 'video'
  : /\.(mp3|m4a|wav|flac|ogg|opus|aac|wma)$/i.test(n) ? 'audio' : /\.(pdf|docx?|xlsx?|pptx?|txt|odt|ods|odp|rtf|csv|md|epub)$/i.test(n) ? 'doc' : 'otro');
pcc.orden = guardado.leer('pcc.orden', 'nuevos');
pcc.tipo = 'todo';
pcc.buscar = '';
pcc.vista = guardado.leer('pcc.vista', 'lista');
pcc.elegidos = null; // Set de nombres mientras se eligen varios
// Miniaturas: se piden de a poco, solo las que se ven, y quedan en memoria mientras la app está abierta.
const minis = new Map(); // clave → url de objeto ('' = no hay)
let pidiendoMinis = 0; const colaMinis = [];
const observadorMinis = typeof IntersectionObserver === 'function' ? new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { observadorMinis.unobserve(e.target); pedirMini(e.target); } }, { rootMargin: '200px' }) : null;
function pedirMini(el) { colaMinis.push(el); seguirMinis(); }
async function seguirMinis() {
  while (pidiendoMinis < 3 && colaMinis.length) {
    const el = colaMinis.shift();
    const clave = el.dataset.mini;
    if (minis.has(clave)) { ponerMini(el, minis.get(clave)); continue; }
    pidiendoMinis++;
    (async () => {
      try {
        const r = await fetch(u(`/api/pc-archivos/miniatura?c=${encodeURIComponent(el.dataset.c)}&r=${encodeURIComponent(el.dataset.r)}`), { headers: { Authorization: `Bearer ${guardado.token}` } });
        const url = r.status === 200 ? URL.createObjectURL(await r.blob()) : '';
        minis.set(clave, url); ponerMini(el, url);
      } catch { /* sin miniatura */ } finally { pidiendoMinis--; seguirMinis(); }
    })();
  }
}
function ponerMini(el, url) { if (!url) return; el.replaceChildren(h('img', { src: url, alt: '', loading: 'lazy', decoding: 'async' })); el.classList.add('con-mini'); }
function entradasVisibles() {
  const todas = (pcc.lista && pcc.lista.entradas) || [];
  const q = pcc.buscar.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  const sirve = (x) => (!q || x.nombre.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').includes(q)) && (x.dir ? pcc.tipo === 'todo' || !!q : pcc.tipo === 'todo' || TIPO_EXT(x.nombre) === pcc.tipo);
  const orden = { nuevos: (a, b) => b.fecha - a.fecha, viejos: (a, b) => a.fecha - b.fecha, nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true, sensitivity: 'base' }), pesados: (a, b) => b.bytes - a.bytes }[pcc.orden] || ((a, b) => b.fecha - a.fecha);
  return todas.filter(sirve).sort((a, b) => (b.dir - a.dir) || orden(a, b));
}
const NOMBRE_TIPO = { todo: 'Todo', foto: 'Fotos', video: 'Videos', audio: 'Audio', doc: 'Documentos' };
const NOMBRE_ORDEN = { nuevos: 'Más nuevos', viejos: 'Más viejos', nombre: 'Nombre', pesados: 'Más pesados' };
function pintarCarpetaPC() {
  const ul = $('#lista-pcc');
  const carpeta = (pcc.carpetas || []).find((x) => x.id === pcc.c);
  const partes = pcc.r ? pcc.r.split('/') : [];
  const adentro = !!pcc.c && !pcc.error;
  // Barra de arriba: volver, nombre de la carpeta y, abajo chiquito, el camino (cada parte se puede tocar).
  $('#pcc-nombre').textContent = partes.length ? partes[partes.length - 1] : carpeta ? carpeta.nombre : 'Carpetas de la PC';

  const camino = [h('button', { type: 'button', onclick: () => entrarPC('') }, 'PC'),
    ...(carpeta ? [h('span', {}, '›'), h('button', { type: 'button', onclick: () => entrarPC(carpeta.id) }, carpeta.nombre)] : []),
    ...partes.slice(0, -1).flatMap((p, i) => [h('span', {}, '›'), h('button', { type: 'button', onclick: () => entrarPC(pcc.c, partes.slice(0, i + 1).join('/')) }, p)])];
  $('#pcc-camino').replaceChildren(...(pcc.c ? camino : []));
  requestAnimationFrame(() => { const c = $('#pcc-camino'); c.scrollLeft = c.scrollWidth; });
  $('#pcc-lupa').hidden = !adentro; $('#pcc-opciones').hidden = !adentro;
  $('#pcc-sup').hidden = !!pcc.elegidos; $('#pcc-sup-elegir').hidden = !pcc.elegidos;
  $('#pcc-busqueda').hidden = !adentro || !pcc.buscando;
  $('#pcc-subir').hidden = !adentro || !!pcc.elegidos;
  // Lo que está filtrando ahora, a la vista y fácil de sacar.
  const activos = [pcc.tipo !== 'todo' ? h('button', { type: 'button', class: 'ficha-activa', onclick: () => { pcc.tipo = 'todo'; pintarCarpetaPC(); } }, `${NOMBRE_TIPO[pcc.tipo]} ✕`) : null,
    pcc.orden !== 'nuevos' ? h('button', { type: 'button', class: 'ficha-activa', onclick: () => { pcc.orden = 'nuevos'; guardado.escribir('pcc.orden', pcc.orden); pintarCarpetaPC(); } }, `Orden: ${NOMBRE_ORDEN[pcc.orden]} ✕`) : null].filter(Boolean);
  $('#pcc-activos').hidden = !adentro || !activos.length;
  $('#pcc-activos').replaceChildren(...activos);
  ul.classList.toggle('cuadricula', pcc.vista === 'cuadricula' && adentro);
  pintarBarraPC();
  if (pcc.error) { ul.replaceChildren(vacio(pcc.error)); return; }
  if (!pcc.c) {
    if (!pcc.carpetas) { ul.replaceChildren(vacio('Cargando…')); return; }
    ul.replaceChildren(...(pcc.carpetas.length ? pcc.carpetas.map((x) => h('li', {}, h('button', { type: 'button', class: 'abrir', onclick: () => entrarPC(x.id) },
      h('span', { class: 'ic mini', html: svg('carpeta', 22) }), h('span', { class: 'datos' }, h('b', {}, x.nombre))))) : [vacio('No hay carpetas compartidas. Se eligen en la PC (Ajustes → Celular).')]));
    return;
  }
  if (!pcc.lista) { ul.replaceChildren(vacio('Cargando…')); return; }
  const entradas = entradasVisibles();
  const total = (pcc.lista.entradas || []).length;
  ul.replaceChildren(...(entradas.length ? entradas.map((x) => {
    const tipo = x.dir ? 'carpeta' : TIPO_EXT(x.nombre);
    const ic = h('span', { class: 'ic mini', html: svg(x.dir ? 'carpeta' : ICONO_EXT(x.nombre), pcc.vista === 'cuadricula' ? 30 : 22) });
    if (!x.dir && tipo !== 'otro') {
      const rel = unir(pcc.r, x.nombre); const clave = `${pcc.c}|${rel}|${x.fecha}|${x.bytes}`;
      Object.assign(ic.dataset, { mini: clave, c: pcc.c, r: rel });
      if (minis.has(clave)) ponerMini(ic, minis.get(clave)); else if (observadorMinis) setTimeout(() => observadorMinis.observe(ic), 0);
    }
    const elegido = pcc.elegidos && pcc.elegidos.has(x.nombre);
    // Mantener apretado un archivo: empieza a elegir varios (como en cualquier explorador).
    let largo = null;
    const boton = h('button', {
      type: 'button', class: 'abrir', 'aria-pressed': pcc.elegidos && !x.dir ? String(!!elegido) : null,
      'aria-label': x.dir ? `Abrir la carpeta ${x.nombre}` : pcc.elegidos ? `${elegido ? 'Quitar' : 'Elegir'} ${x.nombre}` : `Opciones de ${x.nombre}`,
      onclick: () => { if (boton.dataset.largo) { delete boton.dataset.largo; return; } if (x.dir) { if (!pcc.elegidos) entrarPC(pcc.c, unir(pcc.r, x.nombre)); } else if (pcc.elegidos) alternarElegido(x.nombre); else abrirDePC(x); },
      oncontextmenu: (e) => e.preventDefault(),
    },
    ic, pcc.elegidos && !x.dir ? h('span', { class: 'marca', 'aria-hidden': 'true', html: elegido ? svg('tilde', 16) : '' }) : null,
    h('span', { class: 'datos' }, h('b', {}, x.nombre), h('span', {}, x.dir ? 'Carpeta' : [tam(x.bytes), cuando(x.fecha)].filter(Boolean).join(' · '))));
    if (!x.dir) {
      boton.addEventListener('pointerdown', () => { clearTimeout(largo); largo = setTimeout(() => { boton.dataset.largo = '1'; if (!pcc.elegidos) pcc.elegidos = new Set(); vibrar(20); alternarElegido(x.nombre); }, 480); });
      ['pointerup', 'pointercancel', 'pointerleave', 'pointermove'].forEach((t) => boton.addEventListener(t, (e) => { if (t !== 'pointermove' || Math.abs(e.movementY) + Math.abs(e.movementX) > 6) clearTimeout(largo); }));
    }
    return h('li', { class: `${elegido ? 'elegido' : ''} t-${tipo}` }, boton);
  }) : [vacio(total ? 'Nada coincide con la búsqueda o el filtro.' : 'Esta carpeta está vacía.')]));
}
function alternarElegido(nombre) {
  if (!pcc.elegidos) return;
  if (pcc.elegidos.has(nombre)) pcc.elegidos.delete(nombre); else pcc.elegidos.add(nombre);
  if (!pcc.elegidos.size) pcc.elegidos = null;
  vibrar(10); pintarCarpetaPC();
}
function pintarBarraPC() {
  const n = pcc.elegidos ? pcc.elegidos.size : 0;
  $('#pcc-cuantos').textContent = n === 1 ? '1 elegido' : `${n} elegidos`;
  ['#pcc-b-whatsapp', '#pcc-b-compartir', '#pcc-b-bajar'].forEach((x) => { $(x).disabled = !n; });
}
const elegidosPC = () => ((pcc.lista && pcc.lista.entradas) || []).filter((x) => !x.dir && pcc.elegidos && pcc.elegidos.has(x.nombre));
// ⋮: ordenar, qué mostrar, cómo verlo, elegir varios, fijar en Inicio.
function opcionesCarpetaPC() {
  const grupo = (titulo, opciones, valor, elegir) => h('div', { class: 'campo' }, h('span', { class: 'etiqueta' }, titulo),
    h('div', { class: 'opciones-lista', role: 'radiogroup', 'aria-label': titulo }, Object.entries(opciones).map(([v, t]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === valor), class: v === valor ? 'on' : '', onclick: () => { elegir(v); hojaEd.close(); pintarCarpetaPC(); } }, v === valor ? h('span', { html: svg('tilde', 16) }) : h('span', {}), t))));
  editor(($('#pcc-nombre').textContent || 'Carpeta'), [
    grupo('Ordenar por', NOMBRE_ORDEN, pcc.orden, (v) => { pcc.orden = v; guardado.escribir('pcc.orden', v); }),
    grupo('Mostrar', NOMBRE_TIPO, pcc.tipo, (v) => { pcc.tipo = v; }),
    grupo('Ver como', { lista: 'Lista', cuadricula: 'Cuadrícula (con miniaturas grandes)' }, pcc.vista, (v) => { pcc.vista = v; guardado.escribir('pcc.vista', v); }),
  ], [
    { texto: 'Elegir varios', hacer: () => { pcc.elegidos = new Set(); pintarCarpetaPC(); return true; } },
    { texto: 'Agregar esta carpeta a Inicio', hacer: () => { fijarCarpetaEnInicio(); return true; } },
    { texto: 'Actualizar', hacer: () => { pcc.carpetas = null; cargarCarpetaPC(); return true; } },
    { texto: 'Cerrar', clase: 'texto', hacer: () => true },
  ]);
}
function fijarCarpetaEnInicio() {
  const carpeta = (pcc.carpetas || []).find((x) => x.id === pcc.c);
  const nombre = pcc.r ? pcc.r.split('/').pop() : carpeta ? carpeta.nombre : 'Carpeta';
  widgets.push(normalizarW({ tipo: 'carpeta', tam: 2, alto: 2, c: pcc.c, r: pcc.r, nombre }));
  guardarWidgets(); pintarInicio();
  aviso(`Listo: "${nombre}" está en Inicio, con sus archivos más nuevos.`, { tipo: 'bien', ms: 4000, accion: { texto: 'Ver', hacer: () => irA('inicio') } });
}
// Mandar por WhatsApp desde la PC (no gasta datos del celular).
function mandarPorWhatsAppDesdePC(archivos) {
  const para = entrada(guardado.leer('pcc.para', ''), { placeholder: 'Contacto, grupo o Yo', list: 'contactos', 'aria-label': 'A quién' });
  editor(archivos.length === 1 ? `Mandar "${archivos[0].nombre}"` : `Mandar ${archivos.length} archivos`, [
    campoEd('A quién', para),
  ], [
    { texto: 'Mandar', clase: 'principal', hacer: async () => {
      const c = para.value.trim(); if (!c) throw new Error('Escribí a quién mandárselo.');
      guardado.escribir('pcc.para', c);
      const r = await api('/api/pc-archivos/enviar', { metodo: 'POST', cuerpo: { c: pcc.c, r: archivos.map((x) => unir(pcc.r, x.nombre)), contacto: c }, espera: 300000 });
      aviso(r.texto || 'Listo.', { tipo: 'bien', ms: 5000 });
      if (pcc.elegidos) { pcc.elegidos = null; pintarCarpetaPC(); }
      return true;
    } },
    { texto: 'Cancelar', clase: 'texto', hacer: () => true },
  ]);
}
async function bajarVarios(archivos, como) {
  const total = archivos.reduce((t, x) => t + x.bytes, 0);
  if (conDatos && total > 100e6 && !confirm(`Son ${tam(total)} y estás con datos móviles. ¿Sigo?`)) return;
  const blobs = [];
  for (const [i, x] of archivos.entries()) {
    aviso(`Trayendo ${i + 1} de ${archivos.length}…`, { ms: 0 });
    const blob = await traerDePC(`/api/pc-archivos/bajar?c=${encodeURIComponent(pcc.c)}&r=${encodeURIComponent(unir(pcc.r, x.nombre))}`, (f) => aviso(`Trayendo ${i + 1} de ${archivos.length}: ${Math.round(f * 100)} %`, { ms: 0 }), x.bytes);
    if (como === 'bajar') { if (NATIVO) await aAndroid(blob, x.nombre, destinoCelu()); else { const enlace = URL.createObjectURL(blob); const a = h('a', { href: enlace, download: x.nombre }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(enlace), 60000); } }
    else blobs.push(new File([blob], x.nombre, { type: blob.type }));
  }
  if (como === 'bajar') { aviso(NATIVO ? `Listo: ${archivos.length === 1 ? 'está' : 'están'} en la carpeta Jarvis${enGaleria() ? ' (fotos y videos, en la Galería)' : ' de Descargas'}.` : 'Listo, en Descargas.', { tipo: 'bien', ms: 5000 }); return; }
  aviso('');
  if (NATIVO && blobs.length === 1) { await aAndroid(blobs[0], blobs[0].name, 'compartir'); return; }
  if (navigator.canShare && navigator.canShare({ files: blobs })) { await navigator.share({ files: blobs }).catch((e) => { if (e.name !== 'AbortError') throw e; }); return; }
  if (NATIVO) { for (const f of blobs) await aAndroid(f, f.name, 'compartir'); return; }
  throw new Error('Este navegador no deja compartir varios archivos juntos: bajalos y compartilos desde ahí.');
}
$('#pcc-atras').innerHTML = svg('atras', 22);
$('#pcc-lupa').innerHTML = svg('buscar', 22);
$('#pcc-opciones').innerHTML = svg('menu', 22);
$('#pcc-b-cancelar').innerHTML = svg('cerrar', 22);
$('#pcc-b-compartir').innerHTML = svg('compartir', 22);
$('#pcc-b-whatsapp').innerHTML = svg('whatsapp', 22);
$('#pcc-b-bajar').innerHTML = svg('bajar', 22);
$('#pcc-subir').innerHTML = svg('subir', 24);
$('#pcc-atras').addEventListener('click', () => { const partes = pcc.r ? pcc.r.split('/') : []; if (partes.length) entrarPC(pcc.c, partes.slice(0, -1).join('/')); else if (pcc.c) entrarPC(''); else irAUbicacion('raiz'); });
$('#pcc-lupa').addEventListener('click', () => { pcc.buscando = !pcc.buscando; if (!pcc.buscando) { pcc.buscar = ''; $('#pcc-buscar').value = ''; } pintarCarpetaPC(); if (pcc.buscando) $('#pcc-buscar').focus(); });
$('#pcc-opciones').addEventListener('click', () => opcionesCarpetaPC());
$('#pcc-b-todos').addEventListener('click', () => { const archivos = entradasVisibles().filter((x) => !x.dir); pcc.elegidos = new Set(pcc.elegidos && pcc.elegidos.size === archivos.length ? [] : archivos.map((x) => x.nombre)); if (!pcc.elegidos.size) pcc.elegidos = null; pintarCarpetaPC(); });
$('#pcc-b-cancelar').addEventListener('click', () => { pcc.elegidos = null; pintarCarpetaPC(); });
$('#pcc-b-whatsapp').addEventListener('click', () => mandarPorWhatsAppDesdePC(elegidosPC()));
const conAviso = (fn) => async () => { try { await fn(); } catch (e) { aviso(e instanceof SinPC ? 'Tu PC no responde.' : e.message, { tipo: 'mal', ms: 6000 }); } };
$('#pcc-b-compartir').addEventListener('click', conAviso(() => bajarVarios(elegidosPC(), 'compartir')));
$('#pcc-b-bajar').addEventListener('click', conAviso(async () => { await bajarVarios(elegidosPC(), 'bajar'); pcc.elegidos = null; pintarCarpetaPC(); }));
$('#pcc-buscar').addEventListener('input', (e) => { pcc.buscar = e.target.value; pintarCarpetaPC(); });
// Traer un archivo de la PC con progreso. En la app pasa por la propia app (sin bloqueos del WebView).
async function traerDePC(ruta, alAvanzar = () => {}, bytes = 0) {
  let r;
  try { r = await fetch(u(ruta), { headers: { Authorization: `Bearer ${guardado.token}` }, cache: 'no-store' }); } catch { throw new SinPC('Tu PC no responde.'); }
  if (!r.ok || !r.body) throw new Error(r.status === 404 ? 'Ese archivo ya no está en la PC.' : `La PC contestó ${r.status}.`);
  const total = Number(r.headers.get('content-length')) || bytes || 0;
  const lector = r.body.getReader(); const partes = []; let n = 0;
  for (;;) { const { done, value } = await lector.read(); if (done) break; partes.push(value); n += value.length; if (total) alAvanzar(n / total); }
  return new Blob(partes, { type: r.headers.get('content-type') || 'application/octet-stream' });
}
function abrirDePC(x) {
  const ruta = `/api/pc-archivos/bajar?c=${encodeURIComponent(pcc.c)}&r=${encodeURIComponent(unir(pcc.r, x.nombre))}`;
  const c = pcc.c; const rel = unir(pcc.r, x.nombre);
  const tipo = TIPO_EXT(x.nombre);
  const avisarDatos = () => conDatos && x.bytes > 100e6 && !confirm(`Pesa ${tam(x.bytes)} y estás con datos móviles. ¿Sigo?`);
  // Vista previa: la miniatura que ya hay (o el ícono); la foto entera si es chica.
  const clave = `${c}|${rel}|${x.fecha}|${x.bytes}`;
  const caja = h('div', { class: 'ha-vista', html: svg(x.dir ? 'carpeta' : ICONO_EXT(x.nombre), 48) });
  if (minis.get(clave)) caja.replaceChildren(h('img', { src: minis.get(clave), alt: '' }));
  if (tipo === 'foto' && x.bytes < 25e6) traerDePC(ruta, () => {}, x.bytes).then((b) => { if (abierto && abierto.pc === x) caja.replaceChildren(h('img', { src: URL.createObjectURL(b), alt: x.nombre })); }).catch(() => {});
  abierto = { pc: x, a: { nombre: x.nombre }, enCel: false, url: '' };
  $('#ha-medio').className = 'vista'; $('#ha-medio').replaceChildren(caja);
  $('#ha-nombre').textContent = x.nombre;
  $('#ha-datos').textContent = [tam(x.bytes), cuando(x.fecha), ((pcc.carpetas || []).find((k) => k.id === c) || {}).nombre].filter(Boolean).join(' · ');
  $('#ha-progreso').hidden = true;
  const bajar = async () => {
    if (avisarDatos()) return;
    if (await trabajando(null, async () => {
      const blob = await traerDePC(ruta, (f) => progreso(f), x.bytes);
      if (NATIVO) { const r = await aAndroid(blob, x.nombre, destinoCelu()); aviso(`Listo: está en ${textoDonde(r && r.donde)}.`, { tipo: 'bien', ms: 5000 }); return; }
      const enlace = URL.createObjectURL(blob); const a = h('a', { href: enlace, download: x.nombre }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(enlace), 60000);
      aviso('Listo: está en Descargas.', { tipo: 'bien' });
    })) hoja.close();
  };
  const compartirPC = async () => {
    if (avisarDatos()) return;
    if (await trabajando(null, async () => {
      const blob = await traerDePC(ruta, (f) => progreso(f), x.bytes);
      if (NATIVO) { await aAndroid(blob, x.nombre, 'compartir'); return; }
      const f = new File([blob], x.nombre, { type: blob.type });
      if (!navigator.canShare || !navigator.canShare({ files: [f] })) throw new Error('Este navegador no deja compartir archivos.');
      await navigator.share({ files: [f] }).catch((e) => { if (e.name !== 'AbortError') throw e; });
    })) hoja.close();
  };
  const esMedio = tipo === 'video' || tipo === 'audio';
  accionesHoja([
    ['bajar', NATIVO ? 'Al celular' : 'Descargar', bajar],
    ['compartir', 'Compartir', compartirPC],
    ['whatsapp', 'WhatsApp', () => { hoja.close(); setTimeout(() => mandarPorWhatsAppDesdePC([x]), 50); }],
    ['pc', 'Abrir en la PC', async () => { if (await trabajando(null, async () => { const r = await api('/api/pc-archivos/abrir', { metodo: 'POST', cuerpo: { c, r: rel } }); aviso(r.texto || 'Listo, lo abrí en la PC.', { tipo: 'bien' }); })) hoja.close(); }],
  ], esMedio ? [['play', 'Guardar en Jarvis para verlo acá', async () => { if (avisarDatos()) return; if (await trabajando(null, async () => { await local.guardarDesde(ruta, { nombre: x.nombre, tipo: tipo === 'audio' ? 'audio' : 'video', bytes: x.bytes }, (f) => progreso(f), { conToken: true }); aviso(`Listo: está en ${dondeQuedo(local.lista()[0])}.`, { tipo: 'bien' }); })) hoja.close(); }]] : []);
  hoja.showModal();
}
// Subir del celular a la carpeta que estás viendo (en casa o desde afuera).
function subirAPC(archivo, c, r, alAvanzar = () => {}) {
  return new Promise((ok, mal) => {
    const x = new XMLHttpRequest();
    x.open('POST', u(`/api/pc-archivos/subir?c=${encodeURIComponent(c)}&r=${encodeURIComponent(r)}&nombre=${encodeURIComponent(archivo.name)}`));
    x.setRequestHeader('Authorization', `Bearer ${guardado.token}`);
    x.upload.onprogress = (e) => { if (e.lengthComputable) alAvanzar(e.loaded / e.total); };
    x.onload = () => { let d = {}; try { d = JSON.parse(x.responseText); } catch {} if (x.status >= 200 && x.status < 300) ok(d); else mal(new Error(d.error || `Error ${x.status}`)); };
    x.onerror = () => mal(new SinPC('Tu PC no responde.'));
    x.send(archivo);
  });
}
$('#pcc-subir').addEventListener('click', () => $('#pcc-archivo').click());
$('#pcc-archivo').addEventListener('change', async (e) => {
  const archivos = [...e.target.files]; e.target.value = '';
  if (!archivos.length) return;
  const total = archivos.reduce((s, a) => s + a.size, 0);
  if (conDatos && total > 100e6 && !confirm(`Son ${tam(total)} y estás con datos móviles. ¿Los subo igual?`)) return;
  const b = $('#pcc-subir'); b.disabled = true;
  let hechos = 0;
  try {
    for (const [i, a] of archivos.entries()) {
      await subirAPC(a, pcc.c, pcc.r, (f) => { aviso(`Subiendo ${archivos.length > 1 ? `${i + 1} de ${archivos.length}` : ''}: ${Math.round(f * 100)} %`, { ms: 0 }); });
      hechos++;
    }
    aviso(hechos === 1 ? `Listo: "${archivos[0].name}" quedó en la PC.` : `Listo: subí ${hechos} archivos a la PC.`, { tipo: 'bien', ms: 5000 });
  } catch (er) { aviso(er instanceof SinPC ? 'Tu PC no responde: no se pudo subir.' : er.message, { tipo: 'mal', ms: 7000 }); }
  finally { b.disabled = false; cargarCarpetaPC(); }
});

// Algo compartido desde otra app del celular (fotos, PDFs, cualquier archivo): a una carpeta de la PC o por WhatsApp.
async function recibirArchivosCompartidos(d) {
  const archivos = (d && d.archivos) || [];
  if (!archivos.length || !guardado.token) return;
  let carpetas = [];
  try { carpetas = (await api('/api/pc-archivos')).carpetas || []; } catch {}
  const destino = elegirDe(guardado.leer('compartir.destino', (carpetas[0] || {}).id || ''), carpetas.map((c) => ({ valor: c.id, nombre: c.nombre })), 'Qué carpeta…');
  const para = entrada('', { placeholder: 'A quién (por WhatsApp)', list: 'contactos' });
  const estadoSubida = h('p', { class: 'tenue' });
  const total = archivos.reduce((s, a) => s + (a.bytes || 0), 0);
  const mandar = async (url) => {
    for (const [i, a] of archivos.entries()) {
      const oyente = await nativo.addListener('subida', (p) => { if (p && p.uri === a.uri) estadoSubida.textContent = `Subiendo ${archivos.length > 1 ? `${i + 1} de ${archivos.length}` : ''}: ${p.pct} %`; });
      try { await nativo.subirArchivo({ uri: a.uri, url: url(a), token: guardado.token }); } finally { try { oyente.remove(); } catch {} }
    }
  };
  editor(archivos.length === 1 ? archivos[0].nombre : `${archivos.length} archivos`, [
    h('p', { class: 'tenue' }, `${tam(total) || ''} · Mandalo a tu PC sin pasar por Drive.`),
    campoEd('A una carpeta de la PC', destino), campoEd('O por WhatsApp desde la PC', para), estadoSubida,
  ], [
    { texto: 'Mandar a la PC', clase: 'principal', hacer: async () => {
      if (!destino.value) throw new Error('Elegí una carpeta (las elegís en la PC: Ajustes → Celular).');
      guardado.escribir('compartir.destino', destino.value);
      await mandar((a) => u(`/api/pc-archivos/subir?c=${encodeURIComponent(destino.value)}&r=&nombre=${encodeURIComponent(a.nombre)}`));
      aviso(archivos.length === 1 ? 'Listo: quedó en la PC.' : `Listo: ${archivos.length} archivos en la PC.`, { tipo: 'bien', ms: 5000 });
    } },
    { texto: 'Mandar por WhatsApp', hacer: async () => {
      const c = para.value.trim(); if (!c) throw new Error('Escribí a quién mandárselo.');
      await mandar((a) => u(`/api/subir?destino=enviar&nombre=${encodeURIComponent(a.nombre)}&contacto=${encodeURIComponent(c)}`));
      aviso(`Listo, se lo mandé a ${c}.`, { tipo: 'bien', ms: 5000 });
    } },
    { texto: 'Cancelar', clase: 'texto', hacer: () => true },
  ]);
}

// ---------- Control de la PC: touchpad, teclado, música y encendido ----------
let filaRemota = Promise.resolve();
let moverPendiente = null;
const remoto = (o, { avisar = false } = {}) => {
  filaRemota = filaRemota.then(() => api('/api/remoto', { metodo: 'POST', cuerpo: o, espera: 15000 }))
    .then((r) => { if (avisar || (r && r.texto)) aviso((r && r.texto) || 'Listo.', { tipo: 'bien' }); })
    .catch((e) => { if (!(e instanceof NoVinculado)) aviso(e instanceof SinPC ? 'Tu PC no responde.' : e.message, { tipo: 'mal' }); });
  return filaRemota;
};
// El mouse se mueve de a tandas (no un pedido por cada milímetro).
function moverMouse(dx, dy) {
  if (moverPendiente) { moverPendiente.dx += dx; moverPendiente.dy += dy; return; }
  moverPendiente = { dx, dy };
  filaRemota = filaRemota.then(() => { const m = moverPendiente; moverPendiente = null; if (!m || (!Math.round(m.dx) && !Math.round(m.dy))) return null; return api('/api/remoto', { metodo: 'POST', cuerpo: { tipo: 'mover', dx: Math.round(m.dx), dy: Math.round(m.dy) }, espera: 8000 }).catch(() => {}); });
}
// ---------- Controles remotos: el mismo patrón en Mouse y teclado, Escritorio y Cámara ----------
// Una barra de botones redondos con ícono y una palabra; los que se prenden y apagan quedan marcados.
function botonCtl({ ic, t, fn, on = null, etiqueta, id }) {
  const b = h('button', { type: 'button', class: `ctl${on ? ' on' : ''}`, ...(id ? { id } : {}), ...(on !== null ? { 'aria-pressed': String(!!on) } : {}), 'aria-label': etiqueta || t, onclick: fn ? (ev) => fn(ev.currentTarget) : null },
    h('span', { class: 'ctl-ic', html: svg(ic, 22) }), h('span', { class: 'ctl-t' }, t));
  return b;
}
// Teclas especiales: las mismas en el escritorio y en Mouse y teclado.
const TECLAS_ESC = [['esc', 'Esc'], ['tab', 'Tab'], ['alt-tab', 'Alt+Tab'], ['win', 'Inicio'], ['escritorio', 'Escritorio'], ['alt-f4', 'Cerrar'], ['izquierda', '←'], ['arriba', '↑'], ['abajo', '↓'], ['derecha', '→'], ['enter', 'Enter'], ['borrar', '⌫'], ['repag', 'Re Pág'], ['avpag', 'Av Pág'], ['copiar', 'Ctrl+C'], ['pegar', 'Ctrl+V'], ['deshacer', 'Ctrl+Z'], ['ctrl-a', 'Ctrl+A'], ['f5', 'F5'], ['f11', 'F11'], ['suprimir', 'Supr'], ['ctrl-shift-esc', 'Adm. tareas']];
const panelTeclas = (caja, mandar) => caja.replaceChildren(...TECLAS_ESC.map(([t, n]) => h('button', { type: 'button', onclick: () => { vibrar(8); mandar(t); } }, n)));
// Escribir en la PC: un campo invisible abre el teclado del celular y cada letra va directo.
function teclearEn(entradaEl, alTexto, alTecla) {
  entradaEl.addEventListener('beforeinput', (e) => {
    if (e.inputType === 'deleteContentBackward') { e.preventDefault(); alTecla('borrar'); return; }
    if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') { e.preventDefault(); alTecla('enter'); }
  });
  entradaEl.addEventListener('input', () => { const t = entradaEl.value; entradaEl.value = ''; if (t) alTexto(t); });
  entradaEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); alTecla('enter'); } else if (e.key === 'Backspace' && !entradaEl.value) { e.preventDefault(); alTecla('borrar'); } });
}
// ---------- Botones de los controles: configuraciones que se eligen y se editan (como los widgets) ----------
// Cada botón sabe dónde tiene sentido: 'ctl' (Mouse y teclado), 'esc' (Escritorio) o los dos.
const BOTONES = {
  clic: { ic: 'mouse', t: 'Clic', en: ['ctl', 'esc'] },
  clicder: { ic: 'clicder', t: 'Clic der.', en: ['ctl', 'esc'] },
  teclado: { ic: 'teclado', t: 'Teclado', en: ['ctl', 'esc'] },
  teclas: { ic: 'teclas', t: 'Teclas', en: ['ctl', 'esc'] },
  pantalla: { ic: 'tele', t: 'Pantalla', en: ['ctl'], etiqueta: 'Ver la pantalla de la PC' },
  modo: { ic: 'toque', t: 'Modo', en: ['esc'], etiqueta: 'Touchpad o tocar' },
  sonido: { ic: 'parlante', t: 'Sonido', en: ['esc'] },
  girar: { ic: 'girar', t: 'Girar', en: ['esc'] },
  play: { ic: 'play', t: 'Play', en: ['ctl', 'esc'], etiqueta: 'Pausa o play' },
  anterior: { ic: 'anterior', t: 'Anterior', en: ['ctl', 'esc'] },
  siguiente: { ic: 'siguiente', t: 'Siguiente', en: ['ctl', 'esc'] },
  bajar: { ic: 'menos', t: 'Vol. −', en: ['ctl', 'esc'], etiqueta: 'Bajar el volumen' },
  subir: { ic: 'mas', t: 'Vol. +', en: ['ctl', 'esc'], etiqueta: 'Subir el volumen' },
  mudo: { ic: 'mudo', t: 'Silencio', en: ['ctl', 'esc'] },
  bloquear: { ic: 'candado', t: 'Bloquear', en: ['ctl', 'esc'] },
  ...Object.fromEntries(TECLAS_ESC.map(([k, n]) => [`k:${k}`, { tx: n, t: n, en: ['ctl', 'esc'], etiqueta: `Tecla ${n}` }])),
};
const PERFILES_DE_SIEMPRE = [
  { id: 'normal', nombre: 'Normal', ctl: ['clic', 'clicder', 'teclado', 'teclas', 'pantalla'], esc: ['teclado', 'teclas', 'clicder', 'modo', 'sonido', 'girar'] },
  { id: 'musica', nombre: 'Música', ctl: ['anterior', 'play', 'siguiente', 'bajar', 'subir', 'mudo'], esc: ['play', 'bajar', 'subir', 'teclado', 'modo', 'girar'] },
  { id: 'trabajo', nombre: 'Trabajo', ctl: ['clic', 'teclado', 'k:alt-tab', 'k:copiar', 'k:pegar', 'k:deshacer'], esc: ['teclado', 'k:alt-tab', 'k:copiar', 'k:pegar', 'clicder', 'modo'] },
];
let perfiles = guardado.leer('botones.perfiles', null) || PERFILES_DE_SIEMPRE;
let perfilId = guardado.leer('botones.perfil', 'normal');
const perfilActual = () => perfiles.find((x) => x.id === perfilId) || perfiles[0];
const guardarPerfiles = () => { guardado.escribir('botones.perfiles', perfiles); guardado.escribir('botones.perfil', perfilId); };
// Qué hace cada botón según dónde está.
function hacerBoton(id, donde) {
  if (id.startsWith('k:')) { const t = id.slice(2); vibrar(8); if (donde === 'esc') mandarEsc({ t: 'tecla', tecla: t }); else remoto({ tipo: 'tecla', tecla: t }); return; }
  if (['play', 'anterior', 'siguiente', 'subir', 'bajar', 'mudo'].includes(id)) { vibrar(8); remoto({ tipo: 'multimedia', tecla: id }); return; }
  switch (id) {
    case 'clic': vibrar(); if (donde === 'esc') mandarEsc({ t: 'clic' }); else remoto({ tipo: 'clic' }); return;
    case 'clicder': if (donde === 'esc') { ESC.derecho = !ESC.derecho; pintarEscBotones(); } else { vibrar(); remoto({ tipo: 'clic', boton: 'derecho' }); } return;
    case 'teclado': { const x = donde === 'esc' ? escEntrada : $('#ctl-entrada'); x.value = ''; x.focus(); return; }
    case 'teclas': { const pnl = $(donde === 'esc' ? '#esc-panel-teclas' : '#ctl-panel-teclas'); pnl.hidden = !pnl.hidden; pintarBarra(donde); return; }
    case 'pantalla': abrirEscritorio(); return;
    case 'modo': ESC.modo = ESC.modo === 'touchpad' ? 'tocar' : 'touchpad'; guardado.escribir('escritorio.modo', ESC.modo); aviso(ESC.modo === 'touchpad' ? 'Touchpad: deslizá para mover el cursor.' : 'Tocar: el clic va donde tocás.', { ms: 2500 }); pintarEscBotones(); return;
    case 'sonido': ESC.mudo = !ESC.mudo; escVideo.muted = ESC.mudo; pintarEscBotones(); return;
    case 'girar': girarEsc(); return;
    case 'bloquear': remoto({ tipo: 'bloquear' }, { avisar: true }); return;
  }
}
function botonDe(id, donde) {
  const b = BOTONES[id]; if (!b) return null;
  let { ic, t } = b; let on = null;
  if (id === 'teclas') on = !$(donde === 'esc' ? '#esc-panel-teclas' : '#ctl-panel-teclas').hidden;
  if (donde === 'esc' && id === 'clicder') on = ESC.derecho;
  if (id === 'modo') { ic = ESC.modo === 'touchpad' ? 'mouse' : 'toque'; t = ESC.modo === 'touchpad' ? 'Touchpad' : 'Tocar'; }
  if (id === 'sonido') { ic = ESC.mudo ? 'mudo' : 'parlante'; on = !ESC.mudo; }
  const el = botonCtl({ ic: ic || 'teclas', t, on, etiqueta: b.etiqueta, fn: () => hacerBoton(id, donde) });
  if (b.tx && b.tx.length <= 6) el.querySelector('.ctl-ic').replaceChildren(h('span', { class: 'ctl-tx' }, b.tx));
  if (b.tx) el.querySelector('.ctl-t').textContent = b.tx.length <= 6 ? 'Tecla' : b.tx;
  return el;
}
function pintarBarra(donde) {
  const ids = (perfilActual()[donde] || []).filter((id) => BOTONES[id] && BOTONES[id].en.includes(donde));
  const barra = $(donde === 'esc' ? '#esc-barra' : '#ctl-barra');
  barra.replaceChildren(...ids.map((id) => botonDe(id, donde)).filter(Boolean));
  barra.classList.toggle('desliza', ids.length > 6);
}
// El ⋮: elegir la configuración de botones, editarla o crear otra.
function menuBotones(donde, extra = []) {
  abrirLista('', [
    ...perfiles.map((x) => ({ icono: 'cuadricula', nombre: x.nombre, marcado: x.id === perfilActual().id, fn: () => { perfilId = x.id; guardarPerfiles(); pintarBarra(donde); } })),
    { icono: 'editar', nombre: 'Editar botones', fn: () => editarBotones(donde, perfilActual()) },
    { icono: 'mas', nombre: 'Nueva configuración', fn: () => editarBotones(donde, null) },
    ...extra,
  ]);
}
function editarBotones(donde, perfil) {
  const nuevo = !perfil;
  const p = perfil ? { ...perfil, ctl: [...perfil.ctl], esc: [...perfil.esc] } : { id: `p${Date.now().toString(36)}`, nombre: '', ctl: [...perfilActual().ctl], esc: [...perfilActual().esc] };
  let lado = donde;
  const nombre = entrada(p.nombre, { placeholder: 'Ej.: Juego', maxlength: '24' });
  const caja = h('div', { class: 'ed-botones-lista' });
  const pintarEd = () => {
    const ids = p[lado];
    const disponibles = Object.keys(BOTONES).filter((id) => BOTONES[id].en.includes(lado) && !ids.includes(id));
    const mini = (id) => h('span', { class: 'eb-ic', html: svg(BOTONES[id].ic || 'teclas', 18) });
    caja.replaceChildren(
      h('div', { class: 'segmentado', role: 'tablist' }, ...[['ctl', 'Mouse y teclado'], ['esc', 'Escritorio']].map(([v, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(lado === v), onclick: () => { lado = v; pintarEd(); } }, t))),
      h('p', { class: 'tenue chico-t' }, `En la barra (${ids.length})`),
      h('ul', { class: 'eb-lista' }, ids.map((id, i) => h('li', {}, mini(id), h('span', { class: 'eb-n' }, BOTONES[id].t),
        h('button', { type: 'button', class: 'icono', 'aria-label': `Subir ${BOTONES[id].t}`, disabled: i === 0, html: svg('atras', 18), style: 'rotate:90deg', onclick: () => { [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]]; pintarEd(); } }),
        h('button', { type: 'button', class: 'icono', 'aria-label': `Bajar ${BOTONES[id].t}`, disabled: i === ids.length - 1, html: svg('atras', 18), style: 'rotate:-90deg', onclick: () => { [ids[i + 1], ids[i]] = [ids[i], ids[i + 1]]; pintarEd(); } }),
        h('button', { type: 'button', class: 'icono', 'aria-label': `Sacar ${BOTONES[id].t}`, html: svg('cerrar', 18), onclick: () => { ids.splice(i, 1); pintarEd(); } })))),
      h('p', { class: 'tenue chico-t' }, 'Agregar'),
      h('div', { class: 'eb-agregar' }, disponibles.map((id) => h('button', { type: 'button', 'aria-label': `Agregar ${BOTONES[id].t}`, onclick: () => { ids.push(id); pintarEd(); } }, mini(id), h('span', {}, BOTONES[id].t)))));
  };
  pintarEd();
  editor(nuevo ? 'Nueva configuración' : 'Editar botones', [campoEd('Nombre', nombre), caja], [
    { texto: 'Guardar', clase: 'principal', hacer: () => {
      p.nombre = nombre.value.trim() || (nuevo ? 'Mía' : p.nombre);
      if (!p.ctl.length && !p.esc.length) throw new Error('Dejá al menos un botón.');
      perfiles = nuevo ? [...perfiles, p] : perfiles.map((x) => (x.id === p.id ? p : x));
      perfilId = p.id; guardarPerfiles(); pintarBarra(donde);
    } },
    ...(!nuevo && perfiles.length > 1 ? [{ texto: 'Borrar', clase: 'texto peligro', hacer: () => { if (!confirm(`¿Borrar "${p.nombre}"?`)) return false; perfiles = perfiles.filter((x) => x.id !== p.id); perfilId = perfiles[0].id; guardarPerfiles(); pintarBarra(donde); } }] : []),
    { texto: 'Cancelar', clase: 'texto', hacer: () => true },
  ]);
}
let controlListo = false;
function pintarBarraControl() { pintarBarra('ctl'); }
$('#ctl-opciones').innerHTML = svg('puntos', 22);
$('#ctl-opciones').addEventListener('click', () => menuBotones('ctl', [{ icono: 'info', nombre: 'Gestos', fn: () => abrirInfo('touchpad') }]));
function prepararControl() {
  pintarBarraControl();
  if (controlListo) return;
  controlListo = true;
  panelTeclas($('#ctl-panel-teclas'), (t) => remoto({ tipo: 'tecla', tecla: t }));
  teclearEn($('#ctl-entrada'), (t) => remoto({ tipo: 'escribir', texto: t }), (t) => remoto({ tipo: 'tecla', tecla: t }));
  armarTouchpad($('#tp'));
}
// Touchpad: un dedo mueve; tocar = clic; dos dedos = desplazar (o tocar con dos = clic derecho); mantener = arrastrar.
// Lo usan la pantalla Control de la PC y el widget de Inicio.
function armarTouchpad(tp) {
  const dedos = new Map();
  let gesto = null;
  const VEL = 1.8;
  tp.addEventListener('pointerdown', (e) => {
    tp.setPointerCapture(e.pointerId);
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size === 1) {
      gesto = { t: Date.now(), x: e.clientX, y: e.clientY, movio: 0, dos: false, arrastrando: false };
      gesto.reloj = setTimeout(() => { if (gesto && gesto.movio < 8 && dedos.size === 1) { gesto.arrastrando = true; vibrar(30); remoto({ tipo: 'apretar' }); } }, 550);
    } else if (gesto) { gesto.dos = true; clearTimeout(gesto.reloj); }
  });
  tp.addEventListener('pointermove', (e) => {
    const d = dedos.get(e.pointerId); if (!d || !gesto) return;
    const dx = e.clientX - d.x; const dy = e.clientY - d.y;
    d.x = e.clientX; d.y = e.clientY;
    gesto.movio += Math.abs(dx) + Math.abs(dy);
    if (gesto.dos) { if (e.pointerId === [...dedos.keys()][0]) { gesto.rueda = (gesto.rueda || 0) - dy; if (Math.abs(gesto.rueda) > 12) { remoto({ tipo: 'rueda', cuanto: Math.round(gesto.rueda * 6) }); gesto.rueda = 0; } } return; }
    const acel = Math.min(3, 1 + Math.hypot(dx, dy) / 18); // rápido = más lejos
    moverMouse(dx * VEL * acel, dy * VEL * acel);
  });
  const soltar = (e) => {
    if (!dedos.has(e.pointerId)) return;
    dedos.delete(e.pointerId);
    if (dedos.size || !gesto) return;
    clearTimeout(gesto.reloj);
    if (gesto.arrastrando) remoto({ tipo: 'apretar', soltar: true });
    else if (gesto.movio < 10 && Date.now() - gesto.t < 300) { vibrar(); remoto({ tipo: 'clic', boton: gesto.dos ? 'derecho' : 'izquierdo' }); }
    gesto = null;
  };
  tp.addEventListener('pointerup', soltar);
  tp.addEventListener('pointercancel', soltar);}

// Energía: bloquear, suspender y apagar a la vista; reiniciar y cancelar, en "más".
const confirmarEnergia = (tipo) => { const p = { suspender: '¿Suspender la PC?', apagar: '¿Apagar la PC? (en 20 segundos)', reiniciar: '¿Reiniciar la PC? (en 20 segundos)' }[tipo]; if (p && !confirm(p)) return; remoto({ tipo }, { avisar: true }); };
// Prender la PC. En la Wi-Fi de casa: Wake-on-LAN (el "paquete mágico" por la red). Desde afuera, ese paquete no llega
// (la red de casa no deja entrar avisos de afuera), así que se usa lo que elegiste en "Prender la PC desde afuera":
//  - app: abrir la app de un enchufe inteligente (con la BIOS en "prender al volver la luz").
//  - link: llamar a una dirección (Home Assistant, IFTTT, la página del router…).
//  - directo: mandar el paquete a tu dirección pública, si el router lo reenvía a la PC.
async function prenderPC(boton) {
  const d = guardado.leer('despertar', null);
  const afuera = guardado.leer('prender.afuera', null);
  let enWifi = true;
  try { enWifi = !!(await nativo.enWifi()).wifi; } catch {}
  if (boton) boton.disabled = true;
  try {
    if (!enWifi) {
      if (!afuera) { configurarPrender(true); return; }
      await prenderDesdeAfuera(afuera, d);
    } else {
      if (!d || !d.mac) { aviso('Todavía no sé prender esta PC: abrí la app una vez con la PC prendida.', { tipo: 'mal', ms: 6000 }); return; }
      await nativo.despertar({ mac: d.mac, broadcast: d.broadcast || '255.255.255.255' });
      // Por si esta Wi-Fi no es la de casa: si hay un camino de afuera que no abre otra app, también se usa.
      if (afuera && afuera.tipo !== 'app') await prenderDesdeAfuera(afuera, d).catch(() => {});
      aviso('Le mandé la señal. En un ratito prende.', { tipo: 'bien', ms: 6000 });
    }
    setTimeout(() => refrescar({ silencioso: true }), 25000);
  } catch (e) { aviso(`No pude prenderla: ${e.message}`, { tipo: 'mal' }); }
  finally { if (boton) boton.disabled = false; }
}
async function prenderDesdeAfuera(afuera, d) {
  if (afuera.tipo === 'app') {
    await nativo.abrirApp({ paquete: afuera.paquete });
    aviso(`Abrí ${afuera.app}: prendé el enchufe de la PC.`, { ms: 6000 });
  } else if (afuera.tipo === 'link') {
    await fetch(afuera.url, { method: 'POST', mode: 'no-cors' }); // la respuesta no se puede leer, pero el pedido sale
    aviso('Listo: llamé a tu dirección para prender la PC.', { tipo: 'bien', ms: 6000 });
  } else if (afuera.tipo === 'directo') {
    if (!d || !d.mac) throw new Error('Todavía no sé prender esta PC: abrí la app una vez con la PC prendida.');
    await nativo.despertar({ mac: d.mac, broadcast: afuera.host, puerto: Number(afuera.puerto) || 9 });
    aviso('Le mandé la señal. Si el router la reenvía, en un ratito prende.', { tipo: 'bien', ms: 7000 });
  }
}
// Cómo prender la PC desde afuera: tres caminos, con los pasos.
async function configurarPrender(porQueNoAnda = false) {
  const actual = guardado.leer('prender.afuera', null) || { tipo: 'app' };
  const apps = await cargarAppsCelu();
  let tipo = actual.tipo;
  const appC = entrada(actual.app || '', { placeholder: 'Tapo, Smart Life, eWeLink…', list: 'dl-apps', 'aria-label': 'App del enchufe' });
  const urlC = entrada(actual.url || '', { placeholder: 'https://…', inputmode: 'url', 'aria-label': 'Dirección para prender' });
  const hostC = entrada(actual.host || '', { placeholder: 'micasa.ddns.net o tu IP pública', 'aria-label': 'Dirección pública' });
  const puertoC = entrada(actual.puerto || '9', { type: 'number', inputmode: 'numeric', 'aria-label': 'Puerto' });
  const paneles = {
    app: h('div', { class: 'campo-clave' },
      h('ol', { class: 'pasos' },
        h('li', {}, 'Enchufá la PC a un enchufe inteligente (Tapo, Smart Life, Sonoff…).'),
        h('li', {}, 'En la BIOS, activá que prenda sola cuando vuelve la luz. En tu MSI: Settings → Advanced → Power Management Setup → Restore after AC Power Loss → Power On.'),
        h('li', {}, 'Con la PC apagada, apagá y prendé el enchufe desde su app: la PC arranca.')),
      h('label', {}, 'App del enchufe'), appC),
    link: h('div', { class: 'campo-clave' },
      h('p', { class: 'tenue' }, 'Si tenés algo que puede prender la PC y se maneja con un link (Home Assistant, IFTTT, la función "Wake on LAN" de algunos routers), pegalo acá. Jarvis lo llama al tocar Prender.'),
      urlC),
    directo: h('div', { class: 'campo-clave' },
      h('ol', { class: 'pasos' },
        h('li', {}, 'En el router, reenviá un puerto UDP (por ejemplo, el 9) a la dirección de la PC en tu red.'),
        h('li', {}, 'Si tu dirección pública cambia, usá un nombre de DDNS (muchos routers lo traen).'),
        h('li', {}, 'Algunos routers y proveedores no lo permiten: si no prende, usá el enchufe.')),
      h('label', {}, 'Dirección pública'), hostC, h('label', {}, 'Puerto'), puertoC),
  };
  const zona = h('div', {});
  const opciones = h('div', { class: 'segmentado', role: 'radiogroup' });
  const pintar = () => { opciones.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === tipo))); zona.replaceChildren(paneles[tipo]); };
  opciones.append(...[['app', 'Enchufe'], ['link', 'Un link'], ['directo', 'Router']].map(([v, t]) => h('button', { type: 'button', role: 'radio', 'data-v': v, onclick: () => { tipo = v; pintar(); } }, t)));
  pintar();
  editor('Cómo prender la PC', [
    h('p', { class: 'tenue' }, porQueNoAnda ? 'Con datos móviles, la señal para prender la PC no llega sola. Elegí cómo prenderla (se configura una vez).' : 'En la misma Wi-Fi que la PC, Jarvis la prende solo. Para prenderla también con datos móviles, elegí una de estas formas.'),
    opciones, zona,
  ], [
    { texto: 'Guardar', clase: 'principal', hacer: async () => {
      let x;
      if (tipo === 'app') { const q = appC.value.trim().toLowerCase(); const a = apps.find((z) => z.nombre.toLowerCase() === q) || apps.find((z) => z.nombre.toLowerCase().includes(q)); if (!q || !a) throw new Error('Elegí la app del enchufe de la lista.'); x = { tipo, app: a.nombre, paquete: a.paquete }; }
      else if (tipo === 'link') { const v = urlC.value.trim(); if (!/^https?:\/\/\S+$/.test(v)) throw new Error('Pegá un link que empiece con https://'); x = { tipo, url: v }; }
      else { const hh = hostC.value.trim(); if (!/^[a-z0-9.-]+$/i.test(hh)) throw new Error('Escribí la dirección pública o el nombre de DDNS.'); x = { tipo, host: hh, puerto: Math.min(65535, Math.max(1, Number(puertoC.value) || 9)) }; }
      guardado.escribir('prender.afuera', x); aviso('Listo.', { tipo: 'bien' }); if (hojaActual === 'ajustes') pintarAjustes();
    } },
    ...(guardado.leer('prender.afuera', null) ? [{ texto: 'Quitar', clase: 'peligro', hacer: () => { guardado.escribir('prender.afuera', null); if (hojaActual === 'ajustes') pintarAjustes(); } }] : []),
    { texto: 'Cerrar', clase: 'texto', hacer: () => true },
  ]);
}

// ---------- Cámara de seguridad: hablar por los parlantes y vigilar ----------
let grabandoVoz = null;
async function empezarAHablar(b) {
  if (grabandoVoz) return;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const tipo = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : '';
    const g = new MediaRecorder(stream, tipo ? { mimeType: tipo, audioBitsPerSecond: 48000 } : {});
    const partes = [];
    grabandoVoz = { g, stream, desde: Date.now() };
    g.ondataavailable = (e) => { if (e.data.size) partes.push(e.data); };
    g.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      const dur = Date.now() - (grabandoVoz ? grabandoVoz.desde : Date.now());
      grabandoVoz = null; b.classList.remove('grabando');
      if (dur < 400 || !partes.length) { aviso('Mantené apretado mientras hablás.', { ms: 2500 }); return; }
      const blob = new Blob(partes, { type: g.mimeType || 'audio/webm' });
      try {
        const r = await fetch(u('/api/hablar'), { method: 'POST', headers: { Authorization: `Bearer ${guardado.token}`, 'Content-Type': blob.type.split(';')[0] }, body: blob });
        if (!r.ok) throw new Error(((await r.json().catch(() => ({}))).error) || `Error ${r.status}`);
        aviso('Sonó en la PC.', { tipo: 'bien', ms: 2000 });
      } catch (e) { aviso(e instanceof TypeError ? 'Tu PC no responde.' : e.message, { tipo: 'mal' }); }
    };
    g.start(250);
    b.classList.add('grabando'); vibrar(20);
    setTimeout(() => { if (grabandoVoz && grabandoVoz.g === g) g.stop(); }, 60000);
  } catch (e) { aviso(e.name === 'NotAllowedError' ? 'Dale permiso de micrófono a Jarvis para hablar.' : e.message, { tipo: 'mal' }); }
}
function dejarDeHablar() { if (grabandoVoz && grabandoVoz.g.state === 'recording') grabandoVoz.g.stop(); }
function pintarVigilar() { if (hojaCam.open) pintarCamaraControles(); }
async function cambiarVigilancia(activo, sensibilidad) {
  try {
    const actual = (estado && estado.camara && estado.camara.vigilando) || {};
    const r = await pedirPC('camara:vigilar', { activo, sensibilidad: sensibilidad || actual.sensibilidad || 'media', grabar: true });
    if (estado && estado.camara) estado.camara.vigilando = r.vigilando;
    aviso(activo ? 'Alarma prendida: si hay movimiento, te aviso y lo grabo.' : 'Alarma apagada.', { tipo: 'bien', ms: 4000 });
    if (activo && NATIVO && !guardado.leer('alInstante', false)) aviso('Para enterarte enseguida, prendé "Avisos al instante".', { ms: 7000, accion: { texto: 'Ajustes', hacer: () => { hojaCam.close(); irA('ajustes'); } } });
  } catch (e) { aviso(errorDe(e), { tipo: 'mal', ms: 7000 }); }
  pintarVigilar(); pintarAjustesSiHace();
}

// ---------- Encontrar el teléfono: la PC pide que suene (como alarma, aunque esté en silencio) hasta tocar "Lo encontré" ----------
let tapaBuscar = null; let pitidoWeb = null;
async function buscarTelefono(accion) {
  if (accion === 'parar') { cerrarBuscar(false); return; }
  if (tapaBuscar) return;
  if (NATIVO) { try { await nativo.sonar({ accion: 'empezar' }); } catch {} }
  else pitidoWeb = pitar(); // en el navegador no se puede saltar el silencio: suena con lo que deje el volumen
  tapaBuscar = h('div', { class: 'bloqueo buscar-tel', role: 'alertdialog', 'aria-label': 'Encontrar el teléfono' },
    h('span', { class: 'ic', html: svg('parlante', 44) }), h('b', {}, '¡Acá estoy!'), h('span', {}, 'Jarvis te ayudó a encontrar el celular.'),
    h('button', { type: 'button', class: 'principal', onclick: () => cerrarBuscar(true) }, 'Lo encontré'));
  document.body.append(tapaBuscar);
}
function cerrarBuscar(avisar) {
  if (NATIVO) nativo.sonar({ accion: 'parar', avisar }).catch(() => {});
  if (pitidoWeb) { pitidoWeb(); pitidoWeb = null; }
  if (tapaBuscar) { tapaBuscar.remove(); tapaBuscar = null; }
  if (avisar && !NATIVO) api('/api/telefono/encontrado', { metodo: 'POST', cuerpo: {} }).catch(() => {});
}
function pitar() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const reloj = setInterval(() => { const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.value = 1320; g.gain.value = 0.4; o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.35); if (navigator.vibrate) navigator.vibrate(300); }, 700);
    return () => { clearInterval(reloj); ctx.close().catch(() => {}); };
  } catch { return null; }
}

// ---------- Novedades al instante con la app abierta (en la app de Android, cerrada también: lo hace su servicio) ----------
let novedadDesde = 0; let escuchandoNovedades = false;
async function escucharNovedades() {
  if (escuchandoNovedades || !guardado.token) return;
  escuchandoNovedades = true;
  try {
    while (!document.hidden && guardado.token) {
      let r;
      try { r = await api(`/api/novedades?desde=${novedadDesde}`, { espera: 32000 }); } catch { await new Promise((ok) => setTimeout(ok, 8000)); continue; }
      const primera = !novedadDesde;
      novedadDesde = r.hasta || novedadDesde;
      if (primera) continue; // lo viejo ya pasó
      for (const ev of r.eventos || []) if (ev.tipo === 'buscar' && ev.dato) buscarTelefono(ev.dato.accion);
      if ((r.eventos || []).some((ev) => ev.tipo === 'encargo')) refrescar({ silencioso: true });
      for (const ev of r.eventos || []) if (ev.tipo === 'aviso' && ev.dato) aviso(`${ev.dato.titulo}: ${ev.dato.texto}`, { ms: 9000, ...(ev.dato.tipo === 'movimiento' ? { accion: { texto: 'Ver', hacer: () => abrirCamara() } } : {}) });
    }
  } finally { escuchandoNovedades = false; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) escucharNovedades(); });

// ---------- Huella (opcional): pedirla al abrir la app ----------
let bloqueada = false; let ocultaDesde = 0;
async function pedirHuella() {
  if (!NATIVO || !guardado.leer('huella', false) || bloqueada) return;
  bloqueada = true;
  const tapa = h('div', { class: 'bloqueo', role: 'dialog', 'aria-label': 'Jarvis está bloqueado' }, h('span', { class: 'ic', html: svg('ojo', 40) }), h('b', {}, 'Jarvis está bloqueado'),
    h('button', { type: 'button', class: 'principal', onclick: () => probar() }, 'Desbloquear'));
  document.body.append(tapa);
  const probar = async () => {
    try { const r = await nativo.huella({ titulo: 'Desbloquear Jarvis' }); if (r && r.ok) { tapa.remove(); bloqueada = false; } }
    catch (e) { if (/no hay|no tiene|sin huella/i.test(e.message)) { tapa.remove(); bloqueada = false; guardado.escribir('huella', false); aviso('Este celular ya no tiene huella ni bloqueo de pantalla: saqué el pedido de huella.', { ms: 7000 }); } }
  };
  probar();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) ocultaDesde = Date.now();
  else if (ocultaDesde && Date.now() - ocultaDesde > 2 * 60000) pedirHuella();
});

// ---------- Ajustes del celular ----------
const pintarAjustesSiHace = () => { if (hojaActual === 'ajustes') pintarAjustes(); };
function interruptor(valor, texto, info, alCambiar) {
  const c = casilla(valor, texto);
  c.c.addEventListener('change', () => alCambiar(c.c.checked, c.c));
  return h('div', { class: 'ajuste' }, c.nodo, info ? botonInfo(info) : null);
}
// ---------- Claves de IA propias del celular (Groq, Gemini) ----------
// Gratis y sin tarjeta. Con ellas Jarvis entiende pedidos aunque no haya PC. Se prueban antes de guardarlas.
const SERVICIOS_IA = {
  groq: { nombre: 'Groq', base: 'https://api.groq.com/openai/v1', alta: 'https://console.groq.com/keys', sitio: 'console.groq.com',
    que: 'Gratis y sin tarjeta. Es la más rápida (contesta en menos de un segundo) y tiene un cupo diario generoso para uso personal.',
    pasos: ['Tocá "Abrir console.groq.com" (se abre el navegador).', 'Entrá con tu cuenta de Google (o creá una cuenta gratis).', 'Tocá "Create API Key", ponele cualquier nombre (por ejemplo, Jarvis) y tocá "Submit".', 'Copiá la clave que aparece (empieza con gsk_). Se muestra una sola vez.', 'Volvé a Jarvis, pegala abajo y tocá "Probar y guardar".'] },
  gemini: { nombre: 'Gemini', base: 'https://generativelanguage.googleapis.com/v1beta/openai', alta: 'https://aistudio.google.com/apikey', sitio: 'aistudio.google.com',
    que: 'Gratis, de Google. Sirve de respaldo si se acaba el cupo de Groq: cientos de pedidos gratis por día.',
    pasos: ['Tocá "Abrir aistudio.google.com".', 'Entrá con tu cuenta de Google y aceptá los términos si te los pide.', 'Tocá "Crear clave de API" (Create API key) y elegí "Crear en un proyecto nuevo".', 'Copiá la clave.', 'Volvé a Jarvis, pegala abajo y tocá "Probar y guardar".'] },
};
async function probarClave(id, clave) {
  const k = String(clave || '').trim();
  if (!k) throw new Error('Pegá la clave.');
  if (id === 'groq') {
    const r = await httpIA('https://api.groq.com/openai/v1/models', { cabeceras: { Authorization: `Bearer ${k}` }, espera: 15000 });
    if (r.status === 401 || r.status === 403) throw new Error('Groq no aceptó esa clave.');
    if (r.status >= 400) throw new Error(`Groq contestó ${r.status}.`);
    const hay = new Set((r.dato.data || []).map((m) => m.id));
    const modelos = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'llama-3.3-70b-versatile'].filter((m) => !hay.size || hay.has(m));
    return { id, nombre: 'Groq', base: SERVICIOS_IA.groq.base, clave: k, modelos: modelos.length ? modelos : ['openai/gpt-oss-120b'] };
  }
  const r = await httpIA(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(k)}&pageSize=200`, { espera: 15000 });
  if (r.status === 400 || r.status === 401 || r.status === 403) throw new Error('Gemini no aceptó esa clave.');
  if (r.status >= 400) throw new Error(`Gemini contestó ${r.status}.`);
  // Los "flash" que generan texto, de la versión más nueva a la más vieja (lite primero: más cupo gratis).
  const nombres = (r.dato.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent')).map((m) => String(m.name || '').replace(/^models\//, ''))
    .filter((n) => /^gemini-[\d.]+-flash(-lite)?$/.test(n));
  const ver = (n) => parseFloat((/gemini-([\d.]+)/.exec(n) || [])[1] || '0');
  nombres.sort((a, b) => ver(b) - ver(a) || (/lite/.test(b) ? 1 : 0) - (/lite/.test(a) ? 1 : 0));
  return { id, nombre: 'Gemini', base: SERVICIOS_IA.gemini.base, clave: k, modelos: nombres.slice(0, 3).length ? nombres.slice(0, 3) : ['gemini-2.5-flash'] };
}
function guardarClave(prov) {
  const l = (guardado.leer('ia.propias', []) || []).filter((x) => x.id !== prov.id);
  // Groq primero (más rápido), después Gemini.
  l.push(prov); l.sort((a, b) => (a.id === 'groq' ? -1 : b.id === 'groq' ? 1 : 0));
  guardado.escribir('ia.propias', l);
}
function quitarClave(id) { guardado.escribir('ia.propias', (guardado.leer('ia.propias', []) || []).filter((x) => x.id !== id)); }
// Campo para pegar una clave, con "Conseguir una" y "Probar y guardar". alListo(prov) al guardar.
function campoClave(id, alListo) {
  const sv = SERVICIOS_IA[id];
  const c = entrada('', { placeholder: id === 'groq' ? 'gsk_…' : 'Clave de Gemini', autocomplete: 'off', spellcheck: 'false', 'aria-label': `Clave de ${sv.nombre}` });
  const estadoC = h('p', { class: 'tenue', 'aria-live': 'polite' });
  const probar = h('button', { type: 'button', class: 'principal', onclick: async () => {
    probar.disabled = true; estadoC.textContent = 'Probando…';
    try { const prov = await probarClave(id, c.value); guardarClave(prov); estadoC.textContent = `Lista: ${sv.nombre} funciona.`; c.value = ''; alListo(prov); }
    catch (e) { estadoC.textContent = e.message; } finally { probar.disabled = false; }
  } }, 'Probar y guardar');
  return h('div', { class: 'campo-clave' }, h('p', { class: 'tenue' }, sv.que),
    h('ol', { class: 'pasos' }, ...sv.pasos.map((t) => h('li', {}, t))),
    h('button', { type: 'button', onclick: () => abrirEnlace(sv.alta).catch(() => {}) }, `Abrir ${sv.sitio}`), c, probar, estadoC,
    h('p', { class: 'tenue' }, 'La clave queda guardada solo en este celular.'));
}
function seccionClaves(seccion, fila) {
  const propias = guardado.leer('ia.propias', []) || [];
  return seccion('Tus claves de IA',
    h('p', { class: 'tenue' }, soloCelu() ? 'Con una clave gratuita Jarvis entiende lo que le pedís. Groq es la más rápida.' : 'Opcional: si cargás las tuyas, el celular las usa antes que las de la PC.'),
    ...['groq', 'gemini'].map((id) => {
      const ya = propias.find((x) => x.id === id);
      return fila(SERVICIOS_IA[id].nombre, ya ? `Cargada (…${ya.clave.slice(-4)})` : 'Sin clave', h('div', { class: 'fila' },
        h('button', { type: 'button', class: 'chico', onclick: () => editor(`Clave de ${SERVICIOS_IA[id].nombre}`, [campoClave(id, () => { hojaEd.close(); pintarAjustes(); aviso('Clave guardada.', { tipo: 'bien' }); })], [{ texto: 'Cerrar', clase: 'texto', hacer: () => true }]) }, ya ? 'Cambiar' : 'Cargar'),
        ya ? h('button', { type: 'button', class: 'chico texto peligro', onclick: () => { if (confirm(`¿Quitar la clave de ${SERVICIOS_IA[id].nombre}?`)) { quitarClave(id); pintarAjustes(); } } }, 'Quitar') : null));
    }));
}
// ---------- Jarvis solo en el celular: configuración inicial ----------
const INICIO_SOLO = [{ tipo: 'hablar', tam: 2 }, { tipo: 'reloj', tam: 1 }, { tipo: 'clima', tam: 1 }, { tipo: 'descargar', tam: 2 }];
const CIELO = (c) => (c === 0 ? 'Despejado' : c <= 2 ? 'Algo nublado' : c === 3 ? 'Nublado' : c <= 48 ? 'Niebla' : c <= 57 ? 'Llovizna' : c <= 67 ? 'Lluvia' : c <= 77 ? 'Nieve' : c <= 82 ? 'Chaparrones' : c <= 86 ? 'Nieve' : 'Tormenta');
async function climaInicio() {
  const ciudad = guardado.leer('ia.ciudad', '');
  if (!ciudad) return { sinCiudad: true };
  try {
    const d = JSON.parse(await climaCelu(ciudad));
    const hoy = d.dias[0] || {};
    const hora = new Date().getHours();
    return { temp: Math.round(d.ahora), codigo: d.codigo, dia: hora >= 7 && hora < 20, cielo: CIELO(d.codigo), ciudad: d.lugar, max: Math.round(hoy.max), min: Math.round(hoy.min), lluvia: hoy.lluvia };
  } catch (e) { return { error: e.message }; }
}
function pintarEstadoSolo() {
  $('#ind-wifi').hidden = true;
  $('#arriba').classList.remove('sin-pc');
  $('#pc').textContent = 'Jarvis';
  $('#estado-pc').textContent = 'En este celular';
  if (pastilla.dataset.fase === 'dormido') fase('reposo');
}
function arrancarSolo() {
  pintarEstadoSolo(); pintarMas();
  cargarInicio(true);
  sincronizarAvisos();
}
// Pasos: nombre → clave de IA → ciudad y avisos → extra de descargas → listo.
function configurarSolo() {
  const caja = $('#inicial');
  $('#vincular').hidden = true; caja.hidden = false;
  const datos = { nombre: guardado.leer('nombre', '') || '', ciudad: guardado.leer('ia.ciudad', '') || '' };
  const pasos = ['nombre', 'clave', 'ciudad', 'extra'];
  let i = 0;
  const pie = (siguiente, { saltear = null } = {}) => h('div', { class: 'ini-pie' },
    h('button', { type: 'button', class: 'texto', onclick: () => { if (i === 0) { caja.hidden = true; mostrarBienvenida(); } else { i--; pintar(); } } }, i === 0 ? 'Volver' : 'Atrás'),
    saltear ? h('button', { type: 'button', class: 'texto', onclick: saltear }, 'Más tarde') : null,
    h('button', { type: 'button', class: 'principal', onclick: siguiente }, i === pasos.length - 1 ? 'Empezar' : 'Seguir'));
  const avanzar = () => { if (i < pasos.length - 1) { i++; pintar(); } else terminar(); };
  const terminar = () => {
    guardado.escribir('nombre', datos.nombre.trim()); guardado.escribir('ia.ciudad', datos.ciudad.trim()); guardado.escribir('solo', true);
    if (!guardado.leer('inicio', null)) { widgets = INICIO_SOLO.map(normalizarW).filter(Boolean); guardarWidgets(); }
    caja.hidden = true;
    mostrarApp(); arrancarSolo();
    aviso(iaDisponible() ? 'Listo: escribile o hablale a Jarvis.' : 'Listo. Para que te entienda, cargá una clave de IA en Ajustes.', { tipo: 'bien', ms: 6000 });
  };
  const pintar = () => {
    const p = pasos[i];
    const punto = h('p', { class: 'tenue ini-paso' }, `Paso ${i + 1} de ${pasos.length}`);
    if (p === 'nombre') {
      const c = entrada(datos.nombre, { placeholder: 'Joaquín', maxlength: '40', 'aria-label': 'Tu nombre' });
      c.addEventListener('input', () => { datos.nombre = c.value; });
      caja.replaceChildren(...[punto, h('h1', {}, 'Jarvis en tu celular, sin PC'), h('p', {}, 'Le podés escribir o hablar: abre apps, pone alarmas y recordatorios, arma WhatsApps, te dice el clima, baja y edita videos. Si después tenés Jarvis en una PC, la vinculás desde Ajustes.'),
        h('label', {}, '¿Cómo te llamo?'), c, pie(avanzar)].filter(Boolean));
      setTimeout(() => c.focus(), 60);
    } else if (p === 'clave') {
      const ya = (guardado.leer('ia.propias', []) || []).map((x) => x.nombre);
      caja.replaceChildren(...[punto, h('h1', {}, 'Para que te entienda'), h('p', {}, 'Jarvis usa una inteligencia artificial en la nube. Con una clave gratuita de Groq (sin tarjeta) alcanza. Gemini es opcional, de respaldo.'),
        ya.length ? h('p', { class: 'ini-ok' }, `Ya está: ${ya.join(' y ')}.`) : null,
        campoClave('groq', () => pintar()),
        h('details', {}, h('summary', {}, 'También Gemini (opcional)'), campoClave('gemini', () => pintar())),
        pie(avanzar, { saltear: ya.length ? null : avanzar })].filter(Boolean));
    } else if (p === 'ciudad') {
      const c = entrada(datos.ciudad, { placeholder: 'Buenos Aires', maxlength: '60', 'aria-label': 'Tu ciudad' });
      c.addEventListener('input', () => { datos.ciudad = c.value; });
      const av = casilla(avisosActivos(), 'Avisarme los recordatorios en el celular');
      caja.replaceChildren(...[punto, h('h1', {}, 'Clima y avisos'), h('label', {}, 'Tu ciudad (para el clima)'), c, av.nodo,
        pie(async () => { if (NATIVO) await cambiarAvisos(av.c.checked).catch(() => {}); avanzar(); })].filter(Boolean));
    } else {
      caja.replaceChildren(...[punto, h('h1', {}, 'Bajar videos y audios'), h('p', {}, 'Para bajar de YouTube, Instagram, TikTok y más en el propio celular hace falta el extra de descargas (~35 MB, se instala una vez como una app chiquita sin ícono). Lo podés instalar ahora o cuando lo necesites.'),
        MEDIOS ? h('button', { type: 'button', onclick: () => instalarExtra() }, 'Instalar el extra ahora') : null,
        pie(avanzar)].filter(Boolean));
    }
  };
  pintar();
}
// Fila de Ajustes del extra de descargas: instalarlo, actualizar yt-dlp o quitarlo.
function filaExtra(fila) {
  if (typeof MEDIOS.extraEstado !== 'function') return null;
  const caja = h('div', { class: 'fila' });
  const pie = h('span', {}, 'Revisando…');
  const nodo = fila('Descargas en el celular', null, caja);
  nodo.querySelector('.datos').append(pie);
  MEDIOS.extraEstado().then((ex) => {
    pie.textContent = !ex.instalado ? (soloCelu() ? 'Falta el componente (~35 MB) para bajar videos y audios.' : 'Falta el componente (~35 MB). Mientras, lo que bajás "al celular" lo baja la PC.') : ex.viejo ? 'Hay una versión nueva del componente.' : 'Listo. Las actualizaciones de Jarvis no lo vuelven a bajar.';
    const btn = (t, f) => h('button', { type: 'button', class: 'chico', onclick: async (ev) => { const b = ev.currentTarget; b.disabled = true; try { await f(); } catch (e) { aviso(e.message, { tipo: 'mal' }); } b.disabled = false; } }, t);
    caja.replaceChildren(...(!ex.instalado || ex.viejo ? [btn(ex.viejo ? 'Actualizar' : 'Instalar', () => ofrecerExtra(ex.viejo))] : [
      btn('Actualizar yt-dlp', async () => { const r = await MEDIOS.ytdlActualizar(); aviso(r.estado === 'actualizado' ? 'Listo: yt-dlp actualizado.' : 'yt-dlp ya estaba al día.', { tipo: 'bien' }); }),
      btn('Quitar', () => MEDIOS.extraQuitar())]), botonInfo('extra'));
  }).catch(() => { pie.textContent = 'Actualizá la app para usarlo.'; });
  return nodo;
}
function pintarAjustes() {
  const e = estado || {};
  const pc = pcElegida();
  const vig = e.camara && e.camara.vigilando;
  const seccion = (titulo, ...hijos) => h('section', { class: 'grupo-ajustes' }, h('h3', {}, titulo), ...hijos.flat().filter(Boolean));
  // Si el control es un campo de texto, va abajo del título y a todo el ancho (al lado no entra y se pisaban).
  const fila = (nombre, valor, boton) => h('div', { class: `ajuste-fila${boton && boton.tagName === 'INPUT' ? ' con-campo' : ''}` }, h('span', { class: 'datos' }, h('b', {}, nombre), valor ? h('span', {}, valor) : null), boton || null);
  $('#ajustes-cuerpo').replaceChildren(...[
    soloCelu() ? seccion('Tu PC',
      fila('Sin PC vinculada', 'Jarvis anda solo en el celular.', h('button', { type: 'button', class: 'chico principal', onclick: () => mostrarVincular('', { volver: true }) }, 'Vincular tu PC')),
      fila('Tu nombre', null, (() => { const c = entrada(guardado.leer('nombre', ''), { placeholder: 'Cómo te llamo', maxlength: '40', 'aria-label': 'Tu nombre' }); c.addEventListener('change', () => guardado.escribir('nombre', c.value.trim())); return c; })())) : null,
    seccionClaves(seccion, fila),
    soloCelu() ? null : seccion('Tu PC',
      fila(e.pc || (pc && pc.nombre) || 'Jarvis', conectado ? (modoAfuera ? 'Conectada' : 'Conectada · misma Wi-Fi') : 'No responde'),
      cola.length ? fila(`${cola.length} ${cola.length === 1 ? 'pedido esperando' : 'pedidos esperando'}`, cola.map((x) => x.titulo).join(' · ').slice(0, 140),
        h('div', { class: 'fila' }, h('button', { type: 'button', class: 'chico', onclick: () => mandarCola() }, 'Mandar'), h('button', { type: 'button', class: 'chico texto peligro', onclick: () => { cola = []; guardado.escribir('cola', cola); pintarAjustes(); } }, 'Descartar'))) : null),
    NATIVO ? seccion('Avisos',
      interruptor(avisosActivos(), soloCelu() ? 'Recordatorios' : 'Recordatorios y eventos', null, (v) => cambiarAvisos(v)),
      soloCelu() ? null : interruptor(guardado.leer('alInstante', false), 'Avisos al instante', 'instante', async (v, c) => {
        if (v) await nativo.pedirPermisoAvisos().catch(() => {});
        guardado.escribir('alInstante', v);
        try { await nativo.avisosAlInstante({ activo: v, base: baseActual(), token: guardado.token }); } catch (er) { guardado.escribir('alInstante', false); c.checked = false; aviso(er.message, { tipo: 'mal' }); }
      }),
      soloCelu() ? null : interruptor(!!guardado.leer('notisPC', false), 'Avisos del celular en la PC', 'notispc', async (v, c) => {
        try {
          const r = await nativo.notisPC({ activo: v });
          guardado.escribir('notisPC', v);
          if (v && !r.permiso) { aviso('Falta un permiso: en la lista, prendé "Jarvis".', { ms: 7000 }); await nativo.notisPermiso(); }
        } catch (er) { c.checked = false; aviso(er.message, { tipo: 'mal' }); }
      }),
      !soloCelu() && guardado.leer('notisPC', false) ? fila('Apps que no se mandan', nombresExcluidos(), h('button', { type: 'button', class: 'chico', onclick: () => elegirExcluidas() }, 'Elegir')) : null) : null,
    (guardado.leer('cierres', []) || []).length ? seccion('Diagnóstico', (() => {
      const x = guardado.leer('cierres', [])[0];
      const que = { anr: 'Dejó de responder', error: 'Falló', error_nativo: 'Falló', memoria: 'Android la cerró por falta de memoria', pantalla: x.texto }[x.motivo] || 'Se cerró';
      const detalle = `${que} · ${new Date(Number(x.cuando)).toLocaleString('es-AR')}\n${x.texto || ''}\n${x.traza || ''}`.trim();
      return fila('Último cierre inesperado', `${que}, ${new Date(Number(x.cuando)).toLocaleString('es-AR', { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`,
        h('button', { type: 'button', class: 'chico', onclick: async () => { try { await navigator.clipboard.writeText(detalle); aviso('Copiado: pegáselo a quien te ayude.', { tipo: 'bien' }); } catch { aviso(detalle, { ms: 15000 }); } } }, 'Copiar detalle'));
    })()) : null,
    seccion('Jarvis en el celular',
      soloCelu() ? null : fila('Claves que comparte la PC', (guardado.leer('ia.proveedores', []) || []).length ? `${guardado.leer('ia.proveedores', []).map((p) => p.nombre).join(' y ')}` : 'Ninguna (en la PC: Ajustes → Celular)',
        h('div', { class: 'fila' }, h('button', { type: 'button', class: 'chico', onclick: async (ev) => { ev.currentTarget.disabled = true; await actualizarIA(); pintarAjustes(); } }, 'Actualizar'), botonInfo('cerebro'))),
      iaDisponible() && !soloCelu() ? interruptor(guardado.leer('ia.donde', 'auto') === 'celular', 'Que piense el celular aunque la PC esté', null, (v) => guardado.escribir('ia.donde', v ? 'celular' : 'auto')) : null,
      fila('Ciudad para el clima', null, (() => { const c = entrada(guardado.leer('ia.ciudad', ''), { placeholder: 'Buenos Aires', maxlength: '60', 'aria-label': 'Ciudad para el clima' }); c.addEventListener('change', () => guardado.escribir('ia.ciudad', c.value.trim())); return c; })()),
      MEDIOS ? interruptor(guardado.leer('galeria', true), 'Guardar en la carpeta Jarvis (se ve en la Galería)', 'galeria', (v) => guardado.escribir('galeria', v)) : null,
      MEDIOS ? interruptor(guardado.leer('descarga.enCelular', true), 'Lo que bajás "al celular", lo baja el celular', 'bajarcelu', (v) => guardado.escribir('descarga.enCelular', v)) : null,
      MEDIOS ? filaExtra(fila) : null),
    NATIVO ? seccion('Seguridad',
      interruptor(guardado.leer('huella', false), 'Pedir la huella', 'huella', async (v, c) => {
        if (!v) { guardado.escribir('huella', false); return; }
        try { const r = await nativo.huella({ titulo: 'Confirmá que sos vos' }); if (!r || !r.ok) throw new Error('No se confirmó.'); guardado.escribir('huella', true); aviso('Listo.', { tipo: 'bien' }); }
        catch (er) { c.checked = false; aviso(er.message, { tipo: 'mal' }); }
      })) : null,
    seccion('Charla',
      interruptor(guardado.leer('voz.leer', false), 'Leer las respuestas en voz alta', null, (v) => guardado.escribir('voz.leer', v)),
      fila('Borrar la charla', '', h('button', { type: 'button', class: 'chico', onclick: () => { charla = []; guardado.escribir('charla', charla); pintarCharla(); aviso('Charla borrada.', { tipo: 'bien' }); } }, 'Borrar'))),
    soloCelu() ? null : seccion('Cámara',
      e.camara && !e.camara.permitida ? h('p', { class: 'tenue' }, 'Apagada en la PC (Ajustes → Celular).') : null,
      fila('Calidad', camOpciones.calidad === 'alta' ? 'Alta (HD)' : 'Normal', h('button', { type: 'button', class: 'chico', onclick: () => { camOpciones.calidad = camOpciones.calidad === 'alta' ? 'normal' : 'alta'; guardado.escribir('camara.opciones', camOpciones); pintarAjustes(); } }, 'Cambiar')),
      e.camara && e.camara.permitida ? interruptor(!!vig, 'Alarma de movimiento', 'vigilar', (v) => cambiarVigilancia(v)) : null,
      vig ? h('div', { class: 'segmentado', role: 'radiogroup', 'aria-label': 'Sensibilidad' }, ...[['baja', 'Poca'], ['media', 'Media'], ['alta', 'Mucha']].map(([x, t]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String((vig.sensibilidad || 'media') === x), onclick: () => cambiarVigilancia(true, x) }, t))) : null),
    seccion('La app',
      NATIVO ? fila(`Versión ${versionApp || '…'}`, ultimaConocida && versionApp && compararVersiones(ultimaConocida, versionApp) > 0 ? `Hay una nueva: ${ultimaConocida}` : '', h('button', { type: 'button', class: 'chico', onclick: () => buscarActualizacion({ avisarSiNoHay: true }) }, 'Buscar')) : null,
      soloCelu() ? null : fila('Este celular', (e.yo && e.yo.nombre) || '', h('button', { type: 'button', class: 'chico peligro', onclick: () => desvincular() }, 'Desvincular')),
      NATIVO && !soloCelu() ? fila('Prender la PC', (() => { const x = guardado.leer('prender.afuera', null); return !x ? 'Por Wi-Fi' : x.tipo === 'app' ? `Por Wi-Fi o con el enchufe (${x.app})` : x.tipo === 'link' ? 'Por Wi-Fi o con un link' : `Por Wi-Fi o por el router (${x.host})`; })(), h('button', { type: 'button', class: 'chico', onclick: () => configurarPrender() }, 'Configurar')) : null,
      fila('Privacidad', '', botonInfo('privacidad')))].filter(Boolean));
}

// ---------- Estado de la PC (widget) ----------
let estadoPcCel = null; let pidiendoEstadoPc = false;
const barraPc = (nombre, uso, extra) => h('div', { class: 'pc-fila' }, h('span', {}, nombre), h('i', {}, h('b', { style: `width:${Math.max(0, Math.min(100, uso || 0))}%`, class: uso >= 90 ? 'alto' : '' })), h('small', {}, `${Math.round(uso || 0)} %${extra ? ` · ${extra}` : ''}`));
function contenidoPc(w) {
  const caja = h('button', { type: 'button', class: 'w-pc', 'data-pc': '', onclick: () => irA('control') });
  pintarWidgetPc(caja, w);
  return caja;
}
function pintarWidgetPc(caja, w) {
  const d = estadoPcCel;
  if (!d) { caja.replaceChildren(h('span', { class: 'tenue' }, 'Estado de la PC…')); return; }
  const filas = [barraPc('CPU', d.cpu && d.cpu.uso), barraPc('RAM', d.ram && d.ram.uso, d.ram ? `${(d.ram.usadaMB / 1024).toFixed(1).replace('.', ',')} GB` : '')];
  if (d.gpu) filas.push(barraPc('GPU', d.gpu.uso, d.gpu.temp != null ? `${d.gpu.temp} °C` : ''));
  caja.replaceChildren(...(w && w.tam === 1 && w.alto !== 2 ? filas.slice(0, 2) : filas));
}
async function refrescarWidgetPc() {
  if (pidiendoEstadoPc || document.hidden || hojaActual !== 'inicio' || !widgets.some((w) => w.tipo === 'pc')) return;
  pidiendoEstadoPc = true;
  try { estadoPcCel = await pedirPC('pc:estado'); document.querySelectorAll('[data-pc]').forEach((c) => { const id = c.closest('[data-id]') && c.closest('[data-id]').dataset.id; pintarWidgetPc(c, widgets.find((w) => w.id === id)); }); } catch {} finally { pidiendoEstadoPc = false; }
}
setInterval(refrescarWidgetPc, 5000);

// ---------- Pestaña PC: todo lo que maneja la computadora, en un lugar ----------
const tarjeta = (...hijos) => h('section', { class: 'tarj' }, ...hijos);
const tituloTarj = (t, extra) => h('div', { class: 'tarj-titulo' }, h('h3', {}, t), extra || null);
const mosaico = (ic, t, fn, sub, extra = {}) => h('button', { type: 'button', class: 'mosaico', onclick: (ev) => fn(ev.currentTarget), ...extra }, h('span', { class: 'mos-ic', html: svg(ic, 24) }), h('b', {}, t), sub ? h('small', {}, sub) : null);
const usoPc = () => { const d = estadoPcCel; return d ? [d.cpu ? `CPU ${Math.round(d.cpu.uso)} %` : '', d.ram ? `RAM ${Math.round(d.ram.uso)} %` : ''].filter(Boolean).join(' · ') : ''; };
function pintarPC() {
  const caja = $('#pc-cuerpo'); if (!caja) return;
  if (soloCelu()) {
    caja.replaceChildren(h('div', { class: 'pc-apagada' },
      h('span', { class: 'pa-ic', html: svg('pc', 34) }),
      h('b', {}, 'Sin PC vinculada'),
      h('span', { class: 'tenue' }, 'Jarvis anda solo en el celular. Con Jarvis en tu PC (Windows) suma programas, juegos, clips, teles, luces y WhatsApp desde la PC.'),
      h('button', { type: 'button', class: 'principal grande', onclick: () => mostrarVincular('', { volver: true }) }, 'Vincular tu PC')));
    return;
  }
  const e = estado || {};
  const pc = pcElegida();
  if (!conectado) {
    const puedePrender = NATIVO && guardado.leer('despertar', null);
    caja.replaceChildren(...[
      h('div', { class: 'pc-apagada' },
        h('span', { class: 'pa-ic', html: svg('apagar', 34) }),
        h('b', {}, estado ? 'Tu PC no responde' : 'Buscando tu PC…'),
        puedePrender ? h('button', { type: 'button', class: 'principal grande', onclick: (ev) => prenderPC(ev.currentTarget) }, 'Prender la PC') : null,
        h('button', { type: 'button', class: puedePrender ? 'texto' : 'principal grande', onclick: () => refrescar() }, 'Reintentar')),
      cola.length ? tarjeta(tituloTarj(`${cola.length} ${cola.length === 1 ? 'pedido esperando' : 'pedidos esperando'}`),
        h('ul', { class: 'lista compacta' }, cola.map((x) => h('li', {}, h('span', { class: 'datos' }, h('b', {}, x.titulo))))),
        h('p', { class: 'tenue' }, 'Salen solos cuando vuelva.')) : null].filter(Boolean));
    return;
  }
  const c = e.clips || {};
  const modo = (e.modos || []).find((m) => m.id === e.modo);
  const camOk = !(e.camara && e.camara.permitida === false);
  const escOk = !(e.escritorio && e.escritorio.permitido === false);
  const mu = e.musica || {};
  caja.replaceChildren(...[
    h('div', { class: 'pc-cabeza' },
      h('span', { class: 'punto-vivo' }),
      h('div', { class: 'datos' }, h('b', {}, e.pc || 'Tu PC'), h('span', { id: 'pc-uso' }, [modo ? `Modo ${modo.nombre.toLowerCase()}` : '', usoPc()].filter(Boolean).join(' · '))),
      (e.modos || []).length ? h('button', { type: 'button', class: 'pildora', onclick: () => abrirLista('Modo', e.modos.map((m) => ({ icono: 'modos', nombre: m.nombre, marcado: m.id === e.modo, fn: () => accion({ tipo: 'modo', modo: m.id }) }))) }, 'Modo') : null),
    ...[e.conexion && e.conexion.sin ? 'La PC está sin internet' : '', e.whatsapp && e.whatsapp !== 'conectado' ? 'WhatsApp desconectado' : ''].filter(Boolean).map((t) => h('p', { class: 'alerta' }, t)),
    h('div', { class: 'mosaicos' },
      mosaico('tele', 'Escritorio', () => abrirEscritorio(), escOk ? '' : 'Apagado en la PC', { class: `mosaico${escOk ? '' : ' apagado'}` }),
      mosaico('mouse', 'Mouse y teclado', () => irA('control')),
      mosaico('camara', 'Cámara', () => abrirCamara(), camOk ? (e.camara && e.camara.vigilando ? 'Alarma prendida' : '') : 'Apagada en la PC', { class: `mosaico${camOk ? '' : ' apagado'}` }),
      mosaico('carpeta', 'Archivos', () => irACarpetas())),
    tarjeta(tituloTarj('Música', h('button', { type: 'button', class: 'icono chico-ic', 'aria-label': 'Escuchar en otro aparato', html: svg('cast', 20), onclick: () => elegirAparato() })),
      h('div', { class: 'pc-musica' },
        h('div', { class: 'datos' }, h('b', {}, mu.cancion || 'Nada sonando'), mu.cancion ? h('span', {}, [mu.artista, mu.destino ? `en ${mu.destino}` : ''].filter(Boolean).join(' · ')) : null),
        ...[['anterior', 'anterior', 'Anterior'], ['alternar', mu.sonando ? 'pausa' : 'play', 'Pausa o play'], ['siguiente', 'siguiente', 'Siguiente']].map(([acc, ic, n]) => h('button', { type: 'button', class: `icono${acc === 'alternar' ? ' grande' : ''}`, 'aria-label': n, html: svg(ic, 22), onclick: (ev) => accion({ tipo: 'musica', accion: acc }, ev.currentTarget) }))),
      (() => {
        const barra = h('input', { type: 'range', min: '0', max: '100', step: '5', value: String(volumenLocal), 'aria-label': 'Volumen de la PC' });
        barra.addEventListener('change', () => { volumenLocal = Number(barra.value); guardado.escribir('volumen', volumenLocal); accion({ tipo: 'volumen', nivel: volumenLocal }); });
        return h('div', { class: 'pc-volumen' }, h('button', { type: 'button', class: 'icono', 'aria-label': 'Silenciar', html: svg('mudo', 20), onclick: (ev) => accion({ tipo: 'volumen', mudo: true }, ev.currentTarget) }), barra, h('span', { html: svg('parlante', 20) }));
      })()),
    tarjeta(tituloTarj('Clips', c.grabando ? h('span', { class: 'rec' }, 'Grabando') : !c.activo ? h('span', { class: 'tenue' }, 'Apagados') : null),
      h('div', { class: 'fila-botones' },
        h('button', { type: 'button', onclick: (ev) => accionClip('guardar', ev.currentTarget) }, h('span', { html: svg('clip', 20) }), 'Guardar'),
        h('button', { type: 'button', class: c.grabando ? 'grabando' : '', onclick: (ev) => accionClip(c.grabando ? 'parar' : 'grabar', ev.currentTarget) }, h('span', { html: svg(c.grabando ? 'pausa' : 'play', 20) }), c.grabando ? 'Parar' : 'Grabar'),
        h('button', { type: 'button', onclick: (ev) => accionClip('captura', ev.currentTarget) }, h('span', { html: svg('camara', 20) }), 'Captura'))),
    tarjeta(tituloTarj('Energía'),
      h('div', { class: 'fila-botones' },
        h('button', { type: 'button', onclick: () => remoto({ tipo: 'bloquear' }, { avisar: true }) }, h('span', { html: svg('candado', 20) }), 'Bloquear'),
        h('button', { type: 'button', onclick: () => confirmarEnergia('suspender') }, h('span', { html: svg('suspender', 20) }), 'Suspender'),
        h('button', { type: 'button', onclick: () => confirmarEnergia('apagar') }, h('span', { html: svg('apagar', 20) }), 'Apagar'),
        h('button', { type: 'button', 'aria-label': 'Más', onclick: () => abrirLista('Energía', [{ icono: 'reiniciar', nombre: 'Reiniciar', fn: () => confirmarEnergia('reiniciar') }, { icono: 'cerrar', nombre: 'Cancelar apagado', fn: () => remoto({ tipo: 'cancelar-apagado' }, { avisar: true }) }]) }, h('span', { html: svg('puntos', 20) }))))].filter(Boolean));
}
async function accionClip(acc, b) {
  const r = await accion({ tipo: 'clip', accion: acc }, b);
  if (r && acc !== 'grabar') aviso(r.texto || 'Listo.', { tipo: 'bien', accion: { texto: 'Ver', hacer: () => irAUbicacion('pc') } });
}
setInterval(async () => {
  if (hojaActual !== 'pc' || document.hidden || !conectado || pidiendoEstadoPc) return;
  pidiendoEstadoPc = true;
  try { estadoPcCel = await pedirPC('pc:estado'); const el = $('#pc-uso'); if (el) { const e = estado || {}; const modo = (e.modos || []).find((m) => m.id === e.modo); el.textContent = [modo ? `Modo ${modo.nombre.toLowerCase()}` : '', usoPc()].filter(Boolean).join(' · '); } } catch {} finally { pidiendoEstadoPc = false; }
}, 5000);

// ---------- Más información: el ícono "i" (lo que antes se explicaba siempre, ahora a pedido) ----------
// "Avisos del celular en la PC": qué apps no se mandan (WhatsApp ya llega a la PC por su cuenta).
const EXCLUIR_DE_SIEMPRE = 'com.whatsapp,com.whatsapp.w4b';
function nombresExcluidos() {
  const pq = String(guardado.leer('notisExcluir', EXCLUIR_DE_SIEMPRE)).split(',').filter(Boolean);
  return pq.map((x) => ((appsCelu || []).find((a) => a.paquete === x) || {}).nombre || (x.startsWith('com.whatsapp') ? 'WhatsApp' : x)).filter((v, i, l) => l.indexOf(v) === i).join(', ') || 'Ninguna';
}
async function elegirExcluidas() {
  const apps = await cargarAppsCelu();
  const elegidas = new Set(String(guardado.leer('notisExcluir', EXCLUIR_DE_SIEMPRE)).split(',').filter(Boolean));
  const lista = h('div', { class: 'lista-apps' }, ...apps.map((a) => { const c = casilla(elegidas.has(a.paquete), a.nombre); c.c.addEventListener('change', () => { if (c.c.checked) elegidas.add(a.paquete); else elegidas.delete(a.paquete); }); return c.nodo; }));
  editor('Apps que no se mandan a la PC', [h('p', { class: 'tenue' }, 'Lo que avisen estas apps queda solo en el celular. WhatsApp viene marcado porque la PC ya lo recibe.'), lista], [
    { texto: 'Guardar', clase: 'principal', hacer: async () => { const v = [...elegidas].join(','); guardado.escribir('notisExcluir', v); await nativo.notisPC({ excluir: v }).catch(() => {}); pintarAjustes(); } },
    { texto: 'Cancelar', clase: 'texto', hacer: () => true },
  ]);
}
const INFOS = {
  touchpad: ['Gestos', ['Deslizá un dedo para mover el mouse.', 'Tocá para hacer clic; con dos dedos, clic derecho.', 'Deslizá con dos dedos para desplazar.', 'Mantené apretado para arrastrar.']],
  escritorio: ['Gestos', ['Touchpad: deslizá para mover el cursor y tocá para hacer clic.', 'Tocar: el clic va donde tocás; deslizá para arrastrar.', 'Pellizcá para hacer zoom; el zoom sigue al cursor.', 'Dos dedos: desplazar. Tocar con dos dedos: clic derecho.']],
  rutinas: ['Rutinas', ['Una rutina es una lista de pasos que hace la PC: abrir programas, mandar mensajes, cambiar el audio…', 'Tocá "Hacer" para hacerla ahora, o la rutina para cambiarla.', 'Pueden hacerse solas: a una hora, al abrir un juego o al llegar a casa.']],
  cerebro: ['Jarvis sin la PC', ['Si la PC está apagada o no contesta, el celular entiende el pedido solo, con tus claves gratuitas de IA (las comparte la PC si en Ajustes → Celular está permitido).', 'Sin la PC puede: abrir apps y links, dejar armado un WhatsApp, llamar, alarmas, temporizadores, recordatorios, clima, música, descargas al celular y tus rutinas del celular.', 'Lo que solo hace la PC (programas, juegos, teles, luces, clips) queda en la fila y sale cuando vuelve.']],
  extra: ['Extra de descargas', ['Para bajar videos y audios en el propio celular, sin la PC, hace falta yt-dlp y ffmpeg. Van en un extra aparte (~35 MB) para que Jarvis pese poco.', 'Se instala una sola vez como una app chiquita sin ícono ("Jarvis Descargas"). Al actualizar Jarvis no se vuelve a bajar.', 'Sin el extra, lo que pedís "al celular" lo baja la PC y el celular se lo trae.']],
  galeria: ['Carpeta Jarvis', ['Lo que pasás de la PC, lo que bajás y los videos que editás quedan en una carpeta "Jarvis" del celular.', 'Fotos y videos: Imágenes → Jarvis (un álbum en la Galería). Audios: Música → Jarvis. El resto: Descargas → Jarvis.', 'Apagado: quedan solo dentro de la app (no se ven en la Galería).']],
  bajarcelu: ['Descargas en el celular', ['"Video al celular" y "Solo audio" los baja el propio celular, con o sin la PC, y quedan en Este celular.', '"En la PC" lo baja la PC (si no contesta, queda en la fila).', 'Apagado: la PC baja todo y el celular se lo trae, como antes.']],
  notispc: ['Avisos del celular en la PC', ['Lo que avisan las apps del celular (mensajes, bancos, envíos…) aparece en el notch de la PC, para no tener que mirar el teléfono.', 'WhatsApp no se manda: la PC ya lo recibe y no queremos avisos repetidos. Podés sumar otras apps a esa lista.', 'Android pide un permiso especial ("Acceso a notificaciones"). Nada se guarda en internet: va directo a tu PC.']],
  instante: ['Avisos al instante', ['Movimiento en la cámara, rutinas que se hicieron solas y otros avisos de la PC, en el momento, aunque la app esté cerrada.', 'También hace falta para encontrar el celular: decile a Jarvis en la PC "¿dónde está mi celular?" y suena como alarma, aunque esté en silencio.', 'Android pide una notificación fija chiquita para seguir conectado. Gasta un poco más de batería.']],
  huella: ['Huella', ['Usa la huella, la cara o el bloqueo de pantalla del celular.', 'Se pide al abrir y si la app estuvo más de 2 minutos cerrada.']],
  vigilar: ['Alarma de movimiento', ['Con la alarma prendida, la PC mira la webcam aunque no estés mirando vos.', 'Si algo se mueve, te avisa al celular y graba hasta que se calme.', 'La grabación queda en Archivos → Jarvis.']],
  privacidad: ['Privacidad', ['Jarvis habla solo con tu PC: nada pasa por servidores de terceros.', 'Cuando no está en la misma Wi-Fi, usa tu propia dirección de Tailscale.']],
};
const hojaInfo = $('#hoja-info');
function abrirInfo(clave) {
  const x = INFOS[clave]; if (!x) return;
  $('#info-titulo').textContent = x[0];
  $('#info-cuerpo').replaceChildren(h('ul', { class: 'info-lista' }, x[1].map((t) => h('li', {}, t))));
  hojaInfo.showModal();
}
const botonInfo = (clave) => h('button', { type: 'button', class: 'icono info', 'aria-label': `Más información: ${(INFOS[clave] || [''])[0]}`, html: svg('info', 20), onclick: () => abrirInfo(clave) });
document.querySelectorAll('.icono.info[data-info]').forEach((b) => { b.innerHTML = svg('info', 20); b.addEventListener('click', () => abrirInfo(b.dataset.info)); });
$('#info-cerrar').addEventListener('click', () => hojaInfo.close());
hojaInfo.addEventListener('click', (e) => { if (e.target === hojaInfo) hojaInfo.close(); });

// ---------- Rutinas: cuándo se hacen solas ----------
const TIPOS_DISPARADOR = [['hora', 'A una hora'], ['juego', 'Al abrir un juego'], ['programa', 'Al abrir un programa'], ['audio', 'Al conectar un aparato de audio'], ['llegar', 'Al llegar a casa (con este celular)'], ['inicio', 'Al prender la PC']];
const DIAS_CORTOS = [[1, 'L'], [2, 'M'], [3, 'X'], [4, 'J'], [5, 'V'], [6, 'S'], [0, 'D']];
function editorDisparadores(r, o) {
  r.disparadores = Array.isArray(r.disparadores) ? r.disparadores : [];
  const caja = h('div', { class: 'disparadores' });
  const pintar = () => caja.replaceChildren(
    ...(r.disparadores.length ? r.disparadores.map((d, i) => {
      let campos = [];
      if (d.tipo === 'hora') {
        d.dias = Array.isArray(d.dias) ? d.dias : [];
        const hora = h('input', { type: 'time', 'aria-label': 'Hora' }); hora.value = d.hora || '08:00'; d.hora = hora.value;
        hora.addEventListener('change', () => { d.hora = hora.value; });
        campos = [hora, h('div', { class: 'dias', role: 'group', 'aria-label': 'Días (ninguno = todos)' }, ...DIAS_CORTOS.map(([n, l]) => h('button', { type: 'button', class: d.dias.includes(n) ? 'on' : '', 'aria-pressed': String(d.dias.includes(n)), onclick: () => { d.dias = d.dias.includes(n) ? d.dias.filter((x) => x !== n) : [...d.dias, n].sort(); pintar(); } }, l))),
          h('p', { class: 'tenue' }, d.dias.length ? '' : 'Todos los días')];
      } else if (d.tipo === 'juego') {
        const s = elegirDe(d.juego || '', (o.juegos || []).map((j) => j.nombre), 'Qué juego (de Steam)…');
        s.addEventListener('change', () => { d.juego = s.value; const j = (o.juegos || []).find((x) => x.nombre === s.value); d.carpeta = j ? j.carpeta : ''; });
        campos = [s];
      } else if (d.tipo === 'programa') {
        const t = entrada(d.proceso, { placeholder: 'Discord.exe', 'aria-label': 'Nombre del programa (.exe)' });
        t.addEventListener('input', () => { d.proceso = t.value.trim(); });
        campos = [t];
      } else if (d.tipo === 'audio') {
        const s = elegirDe(d.salida || '', (o.salidas || []).map((x) => (typeof x === 'string' ? x : x.nombre)), 'Qué aparato…');
        s.addEventListener('change', () => { d.salida = s.value; });
        campos = [s];
      } else if (d.tipo === 'llegar') campos = [h('p', { class: 'tenue' }, 'Cuando el celular vuelve a la Wi-Fi de casa.')];
      return h('div', { class: 'disparador' },
        h('div', { class: 'fila' }, h('b', {}, (TIPOS_DISPARADOR.find(([t]) => t === d.tipo) || [0, d.tipo])[1]),
          h('button', { type: 'button', class: 'icono peligro', 'aria-label': 'Quitar', html: svg('cerrar', 18), onclick: () => { r.disparadores.splice(i, 1); pintar(); } })),
        ...campos);
    }) : [h('p', { class: 'tenue' }, 'Por ahora solo cuando la pedís.')]),
    (() => {
      const s = h('select', { 'aria-label': 'Agregar cuándo se hace sola' }, h('option', { value: '' }, '+ Que se haga sola…'), ...TIPOS_DISPARADOR.map(([t, n]) => h('option', { value: t }, n)));
      s.addEventListener('change', () => { if (!s.value) return; r.disparadores.push(s.value === 'hora' ? { tipo: 'hora', hora: '08:00', dias: [] } : { tipo: s.value }); pintar(); });
      return s;
    })());
  pintar();
  return caja;
}

// ---------- Historial: repetir o convertir en rutina ----------
function botonesHistorial(x) {
  if (!x.dicho) return [];
  return [
    h('button', { type: 'button', class: 'chico', onclick: async (ev) => { const b = ev.currentTarget; b.disabled = true; try { const r = await pedirPC('historial:repetir', x.id); aviso((typeof r === 'string' ? r : r && r.texto) || 'Listo, lo hice de nuevo.', { tipo: 'bien', ms: 5000 }); cargarHistorial(); } catch (e) { aviso(errorDe(e), { tipo: 'mal' }); } b.disabled = false; } }, 'Repetir'),
    h('button', { type: 'button', class: 'chico', onclick: async (ev) => { const b = ev.currentTarget; b.disabled = true; try { await pedirPC('historial:aRutina', x.id); rutinasLista = null; aviso('Listo: quedó como rutina (con botón en el notch).', { tipo: 'bien', ms: 6000, accion: { texto: 'Verla', hacer: () => irA('rutinas') } }); } catch (e) { aviso(errorDe(e), { tipo: 'mal' }); } b.disabled = false; } }, 'Hacer rutina'),
  ];
}

// ---------- Escritorio remoto: ver la pantalla de la PC y manejarla tocando ----------
// WebRTC directo con la PC (la oferta y la respuesta pasan por /api/escritorio). Dos formas de manejar el mouse:
//  - Touchpad (por defecto): deslizar mueve el cursor, tocar hace clic, dos dedos desplazan, mantener arrastra.
//  - Tocar: el clic va donde tocás; deslizar arrastra.
// Con dos dedos se hace zoom (pellizcar) y el zoom sigue al cursor solo.
const hojaEsc = $('#hoja-escritorio');
const escVideo = $('#esc-video'); const escMarco = $('#esc-marco'); const escLienzo = $('#esc-lienzo');
const ESC = { pc: null, canal: null, modo: guardado.leer('escritorio.modo', 'touchpad'), zoom: 1, tx: 0, ty: 0, cursor: { x: 0.5, y: 0.5 }, derecho: false, pantallas: [], pantalla: 0, conectado: false, mudo: false, base: null };
const ICE_ESC = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
const mandarEsc = (o) => { const c = ESC.canal; if (c && c.readyState === 'open') { try { c.send(JSON.stringify(o)); } catch {} } };
function estadoEsc(texto) { const e = $('#esc-estado'); $('#esc-estado-t').textContent = texto || ''; e.hidden = !texto; e.classList.toggle('esperando', /…$/.test(texto || '')); }
function pintarEscBotones() {
  pintarBarra('esc');
  const p = ESC.pantallas;
  $('#esc-pantalla').hidden = p.length < 2;
  if (p.length > 1) $('#esc-pantalla').textContent = `${ESC.pantalla + 1} / ${p.length}`;
}
$('#esc-opciones').innerHTML = svg('puntos', 22);
$('#esc-opciones').addEventListener('click', () => menuBotones('esc', [{ icono: 'info', nombre: 'Gestos', fn: () => abrirInfo('escritorio') }]));
// El video ocupa lo que puede sin deformarse; el zoom y el corrimiento se aplican al marco.
function medirEsc() {
  const W = escLienzo.clientWidth; const H = escLienzo.clientHeight;
  const vw = escVideo.videoWidth || 16; const vh = escVideo.videoHeight || 9;
  const k = Math.min(W / vw, H / vh);
  ESC.base = { w: vw * k, h: vh * k, x: (W - vw * k) / 2, y: (H - vh * k) / 2, W, H };
  Object.assign(escMarco.style, { width: `${ESC.base.w}px`, height: `${ESC.base.h}px`, left: `${ESC.base.x}px`, top: `${ESC.base.y}px` });
  aplicarZoom();
}
function aplicarZoom() {
  const b = ESC.base; if (!b) return;
  if (ESC.zoom <= 1.01) { ESC.zoom = 1; ESC.tx = 0; ESC.ty = 0; }
  // El centro del marco está en el centro de la pantalla; con zoom se puede correr hasta que el borde del video toque el de la pantalla.
  const libreX = Math.max(0, (b.w * ESC.zoom - b.W) / 2); const libreY = Math.max(0, (b.h * ESC.zoom - b.H) / 2);
  ESC.tx = Math.max(-libreX, Math.min(libreX, ESC.tx)); ESC.ty = Math.max(-libreY, Math.min(libreY, ESC.ty));
  escMarco.style.transform = `translate(${ESC.tx}px, ${ESC.ty}px) scale(${ESC.zoom})`;
}
// Con zoom, la vista acompaña al cursor cuando se acerca al borde.
function seguirCursorEsc() {
  const b = ESC.base; if (!b || ESC.zoom <= 1) return;
  const px = b.x + b.w / 2 + ESC.tx + (ESC.cursor.x - 0.5) * b.w * ESC.zoom;
  const py = b.y + b.h / 2 + ESC.ty + (ESC.cursor.y - 0.5) * b.h * ESC.zoom;
  const m = 0.22;
  if (px < b.W * m) ESC.tx += b.W * m - px; else if (px > b.W * (1 - m)) ESC.tx -= px - b.W * (1 - m);
  if (py < b.H * m) ESC.ty += b.H * m - py; else if (py > b.H * (1 - m)) ESC.ty -= py - b.H * (1 - m);
  aplicarZoom();
}
// Punto tocado → coordenadas de la pantalla de la PC (0 a 1).
function puntoEsc(cx, cy) { const r = escMarco.getBoundingClientRect(); return { x: Math.max(0, Math.min(1, (cx - r.left) / r.width)), y: Math.max(0, Math.min(1, (cy - r.top) / r.height)) }; }

async function abrirEscritorio() {
  if (!guardado.token) return;
  if (estado && estado.escritorio && !estado.escritorio.permitido) { aviso('El escritorio remoto está apagado en la PC (Ajustes → Celular).', { tipo: 'mal', ms: 6000 }); return; }
  cerrarEscritorio(false);
  hojaEsc.showModal();
  estadoEsc('Conectando…'); pintarEscBotones();
  $('#esc-info').textContent = '';
  const pc = new RTCPeerConnection({ iceServers: ICE_ESC });
  ESC.pc = pc; ESC.conectado = false; ESC.zoom = 1; ESC.tx = 0; ESC.ty = 0;
  pc.addTransceiver('video', { direction: 'recvonly' });
  pc.addTransceiver('audio', { direction: 'recvonly' });
  const canal = pc.createDataChannel('control', { ordered: true });
  ESC.canal = canal;
  canal.onmessage = (m) => {
    let d; try { d = JSON.parse(m.data); } catch { return; }
    if (d.t === 'cursor') { ESC.cursor = { x: d.x, y: d.y }; seguirCursorEsc(); }
    else if (d.t === 'pantalla') { ESC.pantalla = d.n; ESC.pantallas = d.pantallas || ESC.pantallas; pintarEscBotones(); }
    else if (d.t === 'fin') { aviso('La PC cortó el escritorio.', { ms: 4000 }); cerrarEscritorio(false); hojaEsc.close(); }
  };
  pc.ontrack = (e) => { if (!escVideo.srcObject) escVideo.srcObject = e.streams[0] || new MediaStream([e.track]); else if (e.track.kind === 'audio') escVideo.srcObject.addTrack(e.track); escVideo.muted = ESC.mudo; escVideo.play().catch(() => {}); };
  pc.onconnectionstatechange = () => {
    if (ESC.pc !== pc) return;
    if (pc.connectionState === 'connected') { ESC.conectado = true; estadoEsc(''); vibrar(15); }
    if (pc.connectionState === 'failed') estadoEsc(modoAfuera ? 'Esta red no deja conectar. Probá con otra.' : 'No se pudo conectar.');
    if (pc.connectionState === 'disconnected') estadoEsc('Reconectando…');
  };
  try {
    await pc.setLocalDescription(await pc.createOffer());
    await new Promise((ok) => { if (pc.iceGatheringState === 'complete') ok(); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') ok(); }); setTimeout(ok, 2500); });
    if (ESC.pc !== pc) return;
    const r = await api('/api/escritorio', { metodo: 'POST', cuerpo: { sdp: pc.localDescription.sdp, afuera: modoAfuera, calidad: guardado.leer('escritorio.calidad', 'auto') }, espera: 30000 });
    if (ESC.pc !== pc) return;
    ESC.pantallas = r.pantallas || []; ESC.pantalla = r.pantalla || 0; pintarEscBotones();
    await pc.setRemoteDescription({ type: 'answer', sdp: r.sdp });
    setTimeout(() => { if (ESC.pc === pc && !ESC.conectado && pc.connectionState !== 'failed') estadoEsc('Está tardando…'); }, 12000);
  } catch (e) {
    if (ESC.pc !== pc) return;
    estadoEsc(e instanceof SinPC ? 'Tu PC no responde.' : e.message);
  }
}
function cerrarEscritorio(avisarPC = true) {
  const pc = ESC.pc;
  ESC.pc = null; ESC.canal = null; ESC.conectado = false;
  if (pc) { try { pc.close(); } catch {} if (avisarPC) api('/api/escritorio/cortar', { metodo: 'POST', espera: 5000 }).catch(() => {}); }
  try { escVideo.srcObject = null; } catch {}
  $('#esc-panel-teclas').hidden = true;
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch {}
  try { screen.orientation.unlock(); } catch {}
}
hojaEsc.addEventListener('close', () => cerrarEscritorio(true));
$('#esc-cerrar').innerHTML = svg('cerrar', 22);
$('#esc-cerrar').addEventListener('click', () => hojaEsc.close());
escVideo.addEventListener('loadedmetadata', medirEsc);
escVideo.addEventListener('resize', medirEsc);
new ResizeObserver(medirEsc).observe(escLienzo);
$('#esc-pantalla').addEventListener('click', () => { if (ESC.pantallas.length > 1) mandarEsc({ t: 'pantalla', n: (ESC.pantalla + 1) % ESC.pantallas.length }); });
async function girarEsc() {
  try {
    if (!document.fullscreenElement) await hojaEsc.requestFullscreen();
    const ahora = (screen.orientation && screen.orientation.type) || '';
    await screen.orientation.lock(ahora.startsWith('landscape') ? 'portrait' : 'landscape');
  } catch { aviso('Girá el celular.', { ms: 2500 }); }
}
const escEntrada = $('#esc-entrada');
teclearEn(escEntrada, (t) => mandarEsc({ t: 'escribir', texto: t }), (t) => mandarEsc({ t: 'tecla', tecla: t }));
panelTeclas($('#esc-panel-teclas'), (t) => mandarEsc({ t: 'tecla', tecla: t }));

// Gestos sobre la pantalla.
(function gestosEsc() {
  const dedos = new Map();
  let g = null; // gesto en curso
  let pendiente = null; // mover acumulado (se manda una vez por cuadro)
  const mandarMover = () => { if (pendiente && (Math.abs(pendiente.dx) >= 1 || Math.abs(pendiente.dy) >= 1)) { mandarEsc({ t: 'mover', dx: Math.round(pendiente.dx), dy: Math.round(pendiente.dy) }); pendiente.dx -= Math.round(pendiente.dx); pendiente.dy -= Math.round(pendiente.dy); } pendiente = null; };
  const mover = (dx, dy) => { if (!pendiente) { pendiente = { dx: 0, dy: 0 }; requestAnimationFrame(mandarMover); } pendiente.dx += dx; pendiente.dy += dy; };
  // Cuántos píxeles de la PC es un píxel del dedo (con zoom, más fino).
  const escala = () => { const vw = escVideo.videoWidth || 1920; const b = ESC.base; return b ? (vw / b.w) / ESC.zoom : 1; };
  const distancia = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const centro = () => { const [a, b] = [...dedos.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  escLienzo.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, input, .panel-teclas')) return;
    if (!ESC.conectado) return;
    try { escLienzo.setPointerCapture(e.pointerId); } catch {}
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size === 1) {
      g = { t: Date.now(), x0: e.clientX, y0: e.clientY, movio: 0, dos: false, arrastrando: false };
      if (ESC.modo === 'tocar') { const p = puntoEsc(e.clientX, e.clientY); mandarEsc({ t: 'ir', x: p.x, y: p.y }); }
      g.reloj = setTimeout(() => {
        if (!g || g.movio > 10 || dedos.size !== 1) return;
        if (ESC.modo === 'tocar') { g.largo = true; vibrar(25); mandarEsc({ t: 'clic', boton: 'derecho' }); }
        else { g.arrastrando = true; vibrar(25); mandarEsc({ t: 'apretar' }); }
      }, 520);
    } else if (dedos.size === 2 && g) { g.dos = true; clearTimeout(g.reloj); g.d0 = distancia(); g.c0 = centro(); g.z0 = ESC.zoom; g.t0 = { x: ESC.tx, y: ESC.ty }; g.pellizco = false; g.rueda = 0; }
  });
  escLienzo.addEventListener('pointermove', (e) => {
    const d = dedos.get(e.pointerId); if (!d || !g) return;
    const dx = e.clientX - d.x; const dy = e.clientY - d.y;
    d.x = e.clientX; d.y = e.clientY;
    g.movio += Math.abs(dx) + Math.abs(dy);
    if (g.dos && dedos.size === 2) {
      const dist = distancia(); const c = centro();
      if (!g.pellizco && Math.abs(dist - g.d0) > 28) g.pellizco = true;
      if (g.pellizco) {
        // Zoom alrededor del punto entre los dedos.
        const z = Math.max(1, Math.min(4, g.z0 * (dist / g.d0)));
        const b = ESC.base; const cx = g.c0.x - (b.x + b.w / 2); const cy = g.c0.y - (b.y + b.h / 2);
        ESC.tx = cx - ((cx - g.t0.x) * z) / g.z0 + (c.x - g.c0.x);
        ESC.ty = cy - ((cy - g.t0.y) * z) / g.z0 + (c.y - g.c0.y);
        ESC.zoom = z; aplicarZoom();
      } else if (e.pointerId === [...dedos.keys()][0]) {
        g.rueda += dy;
        if (Math.abs(g.rueda) > 14) { mandarEsc({ t: 'rueda', cuanto: Math.round(g.rueda * 5) }); g.rueda = 0; }
      }
      return;
    }
    if (ESC.modo === 'tocar') {
      if (!g.arrastrando && g.movio > 12 && !g.largo) { g.arrastrando = true; mandarEsc({ t: 'apretar' }); }
      if (g.arrastrando) { const p = puntoEsc(e.clientX, e.clientY); mandarEsc({ t: 'ir', x: p.x, y: p.y }); }
      return;
    }
    const k = escala() * Math.min(2.2, 1 + Math.hypot(dx, dy) / 25);
    mover(dx * k, dy * k);
  });
  const soltar = (e) => {
    if (!dedos.has(e.pointerId)) return;
    dedos.delete(e.pointerId);
    if (dedos.size || !g) return;
    clearTimeout(g.reloj);
    const toque = g.movio < 12 && Date.now() - g.t < 320;
    if (g.arrastrando) mandarEsc({ t: 'apretar', soltar: true });
    else if (g.dos) { if (!g.pellizco && toque) { vibrar(10); mandarEsc({ t: 'clic', boton: 'derecho' }); } }
    else if (toque && !g.largo) { vibrar(8); mandarEsc({ t: 'clic', boton: ESC.derecho ? 'derecho' : 'izquierdo' }); if (ESC.derecho) { ESC.derecho = false; pintarEscBotones(); } }
    g = null;
  };
  escLienzo.addEventListener('pointerup', soltar);
  escLienzo.addEventListener('pointercancel', soltar);
}());

// ---------- Atajos de Android (mantener apretado el ícono, o los widgets de la pantalla de inicio) ----------
function abrirAtajo(atajo) {
  if (!atajo || !guardado.token) return;
  const [que, dato] = String(atajo).split(':');
  if (que === 'hablar') { irA('charla'); setTimeout(() => { const b = document.querySelector('#form-texto .mic, #s-charla .mic'); if (b) b.click(); }, 300); }
  else if (que === 'camara') abrirCamara();
  else if (que === 'clip') accion({ tipo: 'clip', accion: 'guardar' });
  else if (que === 'control') irA('control');
  else if (que === 'escritorio') abrirEscritorio();
  else if (que === 'archivos') irACarpetas();
  else if (que === 'rutina' && dato) accion({ tipo: 'rutina', id: dato });
}
// ---------- Arranque ----------
let relojEstado = null;
function seguir() {
  clearInterval(relojEstado);
  if (document.hidden || !guardado.token) return; // en segundo plano no se pregunta nada (no gasta datos ni batería)
  relojEstado = setInterval(() => refrescar({ silencioso: true }), 8000);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && guardado.token) { refrescar({ silencioso: true }); seguirDescargas(); } seguir(); });

(function iniciar() {
  const desdeQR = /#v=(\d{6})/.exec(location.hash);
  if (!NATIVO && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  if (NATIVO) prepararNativo();
  if (desdeQR && !guardado.token) {
    mostrarVincular();
    campoCodigo.value = `${desdeQR[1].slice(0, 3)} ${desdeQR[1].slice(3)}`;
    $('#nombre-cel').value = nombrePorDefecto();
    $('#nombre-cel').focus();
    return;
  }
  if (!guardado.token && guardado.leer('solo', false)) { mostrarApp(); arrancarSolo(); return; }
  if (!guardado.token) { $('#nombre-cel').value = nombrePorDefecto(); if (NATIVO) mostrarBienvenida(); else mostrarVincular(); return; }
  mostrarApp();
  // Llegó desde "Compartir" de otra app (YouTube, Instagram…): a Descargar con el link puesto.
  const q = new URLSearchParams(location.search);
  const compartido = linkDe([q.get('url'), q.get('texto'), q.get('titulo')].filter(Boolean).join(' '));
  if (compartido) { irA('charla'); sumar('vos', compartido); ofrecerDescarga(compartido); history.replaceState(null, '', '/'); }
  refrescar();
  seguir();
  seguirDescargas();
  if (cola.length) setTimeout(() => mandarCola(), 3000); // por si quedó algo bajado para el celular mientras la app estaba cerrada
}());

