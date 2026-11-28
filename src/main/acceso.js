// Quién está entrando a la PC desde afuera de ella (el celular): mirando la pantalla, mirando la cámara,
// manejando el mouse y el teclado, o con los archivos. No cuenta estar conectado: solo lo que te ve o toca tus cosas.
// Lo usa el notch para que los ojos lo muestren claro mientras pasa (y un ratito después de lo que es instantáneo).
const activos = new Map(); // clave → { tipo, quien }
const pulsos = new Map(); // `${tipo}|${quien}` → reloj
let alCambiar = () => {};
let reloj = null;

function configurar(o = {}) { if (typeof o.alCambiar === 'function') alCambiar = o.alCambiar; }
function avisar() { clearTimeout(reloj); reloj = setTimeout(() => { try { alCambiar(resumen()); } catch {} }, 40); }

// Algo que dura (ver la pantalla, la cámara, bajar un archivo): devuelve con qué cerrarlo.
// `vivo` (opcional) dice si de verdad sigue pasando: si alguna vez no llega el cierre, el repaso de abajo lo limpia igual,
// así el notch nunca se queda mostrando un acceso que ya terminó.
function abrir(tipo, quien = 'El celular', vivo = null) {
  const clave = Symbol(tipo);
  activos.set(clave, { tipo, quien: quien || 'El celular', vivo: typeof vivo === 'function' ? vivo : null });
  avisar();
  repasoEnMarcha();
  let cerrado = false;
  return () => { if (cerrado) return; cerrado = true; activos.delete(clave); avisar(); };
}
// Algo instantáneo (un clic, abrir una carpeta): queda marcado unos segundos, y cada vez que se repite se estira.
function pulso(tipo, quien = 'El celular', ms = 8000) {
  const k = `${tipo}|${quien || 'El celular'}`;
  if (pulsos.has(k)) clearTimeout(pulsos.get(k));
  else { activos.set(k, { tipo, quien: quien || 'El celular' }); avisar(); }
  pulsos.set(k, setTimeout(() => { pulsos.delete(k); activos.delete(k); avisar(); }, ms));
}

// Cada tanto se fija que lo abierto siga pasando.
let repaso = null;
function repasar() {
  let cambio = false;
  for (const [k, a] of activos) {
    if (typeof k === 'string' || !a.vivo) continue;
    let sigue = true;
    try { sigue = !!a.vivo(); } catch { sigue = false; }
    if (!sigue) { activos.delete(k); cambio = true; }
  }
  if (cambio) avisar();
  if (![...activos.keys()].some((k) => typeof k !== 'string')) { clearInterval(repaso); repaso = null; }
  return cambio;
}
function repasoEnMarcha() { if (repaso) return; repaso = setInterval(repasar, 5000); if (repaso.unref) repaso.unref(); }
// "Cortar" desde la PC: además de cortar cada cosa, no queda ninguna marca colgada.
function limpiar() { const habia = activos.size > 0; activos.clear(); for (const r of pulsos.values()) clearTimeout(r); pulsos.clear(); if (habia) avisar(); }

// { pantalla: ['Moto g84'], camara: [...], control: [...], archivos: [...] } solo con lo que está pasando ahora.
function resumen() {
  const r = {};
  for (const a of activos.values()) (r[a.tipo] = r[a.tipo] || new Set()).add(a.quien);
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, [...v]]));
}

module.exports = { configurar, abrir, pulso, resumen, repasar, limpiar };
