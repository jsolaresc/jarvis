// Voces gratis para bajar: el catálogo oficial de Piper (rhasspy/piper-voices en Hugging Face, licencias abiertas).
// Cada voz es un .onnx + su .onnx.json; se instalan igual que una voz propia, y tienen una muestra para escuchar antes.
const fs = require('fs');
const path = require('path');
const { pipeline } = require('stream/promises');
const { DATOS } = require('./config');
const modelos = require('./modelos');

const BASE = process.env.JARVIS_GALERIA_URL || 'https://huggingface.co/rhasspy/piper-voices/resolve/main/';
const CATALOGO = () => path.join(process.env.JARVIS_DATOS || DATOS, 'galeria-voces.json');
const INSTALADAS = () => path.join(process.env.JARVIS_DATOS || DATOS, 'galeria-instaladas.json');
const YA_VIENEN = new Set(['es_MX-claude-high', 'es_AR-daniela-high', 'es_ES-davefx-medium']); // ya están en la lista de Jarvis
const PAISES = { AR: 'Argentina', MX: 'México', ES: 'España', US: 'Estados Unidos', GB: 'Reino Unido', BR: 'Brasil', PT: 'Portugal', FR: 'Francia', IT: 'Italia', DE: 'Alemania' };
const leerJson = (a, d) => { try { return JSON.parse(fs.readFileSync(a, 'utf8')); } catch { return d; } };

async function bajarTexto(url) {
  const r = await modelos.abrir(url, {});
  if (r.statusCode !== 200) { r.resume(); throw new Error(`Hugging Face respondió ${r.statusCode}`); }
  let t = ''; r.setEncoding('utf8'); for await (const trozo of r) t += trozo; return t;
}
// El catálogo cambia poco: se guarda un día.
async function catalogo() {
  const guardado = leerJson(CATALOGO(), null);
  if (guardado && Date.now() - guardado.cuando < 86400000) return guardado.voces;
  try {
    const voces = JSON.parse(await bajarTexto(`${BASE}voices.json`));
    fs.writeFileSync(CATALOGO(), JSON.stringify({ cuando: Date.now(), voces }));
    return voces;
  } catch (e) { if (guardado) return guardado.voces; throw new Error(`No pude traer la lista de voces (${e.message}). ¿Hay internet?`); }
}
const lindo = (t) => String(t || '').replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

// Lista para Ajustes: solo voces de un hablante (las de varios, Jarvis todavía no las usa).
async function listar() {
  const voces = await catalogo();
  const instaladas = leerJson(INSTALADAS(), {});
  const hay = new Set(modelos.voces().map((v) => v.id));
  return Object.values(voces).filter((v) => (v.num_speakers || 1) === 1 && !YA_VIENEN.has(v.key)).map((v) => {
    const onnx = Object.keys(v.files || {}).find((f) => f.endsWith('.onnx'));
    const l = v.language || {};
    const pais = PAISES[l.region] || l.country_english || l.region || '';
    const vid = instaladas[v.key];
    return {
      clave: v.key, nombre: lindo(v.name), idioma: l.family || String(v.key).slice(0, 2), idiomaNombre: l.name_native || l.name_english || l.family,
      pais, calidad: v.quality, mb: onnx ? Math.round((v.files[onnx].size_bytes || 0) / 1048576) : 0,
      muestra: onnx ? `${BASE}${path.posix.dirname(onnx)}/samples/speaker_0.mp3` : '',
      instalada: vid && hay.has(`propia-${vid}`) ? `propia-${vid}` : '',
    };
  }).sort((a, b) => a.idioma.localeCompare(b.idioma) || a.pais.localeCompare(b.pais) || a.nombre.localeCompare(b.nombre));
}

async function bajarA(url, destino, progreso) {
  const r = await modelos.abrir(url, {});
  if (r.statusCode !== 200) { r.resume(); throw new Error(`Hugging Face respondió ${r.statusCode}`); }
  const total = Number(r.headers['content-length']) || 0; let hecho = 0;
  r.on('data', (t) => { hecho += t.length; progreso(hecho, total); });
  await pipeline(r, fs.createWriteStream(destino));
}
// Baja la voz y la deja instalada (como "voz propia": aparece en la lista de voces y sirve para personajes).
async function instalar(clave, progreso = () => {}) {
  const voces = await catalogo();
  const v = voces[clave];
  if (!v) throw new Error('Esa voz ya no está en el catálogo.');
  if ((v.num_speakers || 1) > 1) throw new Error('Esa voz tiene varios hablantes: Jarvis todavía no la puede usar.');
  const onnx = Object.keys(v.files).find((f) => f.endsWith('.onnx'));
  const tmp = path.join(process.env.JARVIS_DATOS || DATOS, 'galeria-temporal');
  fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  const local = path.join(tmp, path.posix.basename(onnx));
  try {
    await bajarA(`${BASE}${onnx}.json`, `${local}.json`, () => {});
    await bajarA(`${BASE}${onnx}`, local, progreso);
    const l = v.language || {};
    const nombre = `${lindo(v.name)} (${PAISES[l.region] || l.name_native || l.region})`;
    const r = require('./vocesprop').instalarVoz(null, { onnx: local, json: `${local}.json`, nombre });
    const inst = leerJson(INSTALADAS(), {}); inst[clave] = r.id; fs.writeFileSync(INSTALADAS(), JSON.stringify(inst));
    return r;
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

module.exports = { listar, instalar, BASE };
