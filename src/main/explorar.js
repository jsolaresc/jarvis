// Clips → Carpetas de la PC: recorrer las carpetas de siempre (y las que sume la persona) para elegir qué editar.
// Solo se muestra lo que Jarvis puede editar, y nada fuera de esas carpetas.
const fs = require('fs');
const path = require('path');

let raicesDe = () => []; // [{ id, nombre, ruta, mia }]
let sirve = () => false; // (nombre) → ¿se puede editar?
function configurar(f) { if (f.raices) raicesDe = f.raices; if (f.sirve) sirve = f.sirve; }

const igual = (a, b) => path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
function raices() {
  const salida = [];
  for (const r of raicesDe()) {
    if (!r.ruta || salida.some((x) => igual(x.ruta, r.ruta))) continue;
    let hay = false; try { hay = fs.statSync(r.ruta).isDirectory(); } catch {}
    if (hay || r.mia) salida.push({ ...r, falta: !hay }); // una carpeta sumada en un disco desconectado se sigue mostrando, para poder sacarla
  }
  return salida;
}
function resolver(id, sub = '') {
  const r = raices().find((x) => x.id === id);
  if (!r) throw new Error('Esa carpeta ya no está en la lista.');
  const raiz = path.resolve(r.ruta);
  const objetivo = path.resolve(raiz, String(sub || '').replace(/^[\\/]+/, ''));
  const base = raiz.endsWith(path.sep) ? raiz : raiz + path.sep; // "D:\" ya termina en barra
  if (objetivo !== raiz && !objetivo.startsWith(base)) throw new Error('Eso está fuera de la carpeta.');
  return objetivo;
}
const OCULTOS = /^(\.|\$|desktop\.ini$|thumbs\.db$|system volume information$)/i;
function listar(id, sub = '') {
  const dir = resolver(id, sub);
  let entradas;
  try { entradas = fs.readdirSync(dir, { withFileTypes: true }); } catch { throw new Error('No pude abrir esa carpeta.'); }
  const carpetas = []; const archivos = [];
  for (const e of entradas) {
    if (OCULTOS.test(e.name)) continue;
    try {
      const st = fs.statSync(path.join(dir, e.name));
      const ruta = [...String(sub || '').split(/[\\/]/).filter(Boolean), e.name].join('/');
      if (st.isDirectory()) carpetas.push({ nombre: e.name, ruta });
      else if (st.isFile() && sirve(e.name)) archivos.push({ nombre: e.name, ruta, bytes: st.size, fecha: st.mtimeMs });
    } catch {}
  }
  carpetas.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true, sensitivity: 'base' }));
  return { carpetas, archivos };
}
module.exports = { configurar, raices, resolver, listar };
