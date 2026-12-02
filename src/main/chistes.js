// Chistes a pedido ("contame un chiste"). Con el modo fuerte prendido se suben de tono, tomando como ejemplo los que anotó
// el usuario. No figura en Ajustes: se prende y se apaga hablando.
const fs = require('fs');
const path = require('path');
const { DATOS } = require('./config');

const ARCHIVO = () => path.join(process.env.JARVIS_DATOS || DATOS, 'chistes.json');
const leer = () => { try { return { activo: false, propios: [], contados: [], ...JSON.parse(fs.readFileSync(ARCHIVO(), 'utf8')) }; } catch { return { activo: false, propios: [], contados: [] }; } };
const escribir = (d) => { fs.mkdirSync(path.dirname(ARCHIVO()), { recursive: true }); fs.writeFileSync(ARCHIVO(), JSON.stringify(d, null, 1)); };
const clave = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 80);

function modo(activo) { const d = leer(); d.activo = !!activo; escribir(d); return d.activo; }
function activo() { return !!leer().activo; }

// Anotar uno o varios (uno por renglón, o separados por "otro:" / "---").
function anotar(texto) {
  const d = leer();
  const nuevos = String(texto || '').split(/\n\s*(?:-{3,}|otro:?)?\s*\n?|\n/).map((t) => t.replace(/^[-•*\d.)\s]+/, '').trim()).filter((t) => t.length > 8);
  const ya = new Set(d.propios.map((p) => clave(p.t)));
  let n = 0;
  for (const t of nuevos) { if (ya.has(clave(t))) continue; d.propios.push({ t: t.slice(0, 600), c: Date.now() }); ya.add(clave(t)); n++; }
  escribir(d);
  return { nuevos: n, total: d.propios.length };
}

const azar = (lista, n) => [...lista].sort(() => Math.random() - 0.5).slice(0, n);
const seNego = (t) => !t || t.length < 12 || /\b(no puedo|lo siento|no me siento|no es apropiado|prefiero no|no voy a|as an ai|i can't|i cannot)\b/i.test(t);

// preguntar(mensajes) → { texto }: el mismo modelo que usa Jarvis para pensar.
async function contar(preguntar, { fuerte = null } = {}) {
  const d = leer();
  const negro = fuerte === null ? d.activo : !!fuerte;
  const recientes = d.contados.slice(-25);
  const ejemplos = azar(d.propios, 8).map((p) => `- ${p.t}`).join('\n');
  const sistema = negro
    ? ['Sos un comediante de humor negro rioplatense, filoso y sin anestesia. Contá UN chiste corto (hasta 3 oraciones), con un remate que sorprenda.',
      'Humor negro de verdad: muerte, enfermedades, funerales, accidentes, tragedias, orfandad, la desgracia ajena. Que sea fuerte, que haga decir "uh, no" y reírse igual.',
      'Lo que no: insultos o desprecio hacia un grupo por su origen, religión, color, orientación o discapacidad como blanco de la burla. Lo grave está en la situación, no en odiar a nadie.',
      ejemplos ? `Al usuario le gustan estos, que anotó él: mismo estilo, pero subí la vara (nuevos, no los repitas):\n${ejemplos}` : '',
      recientes.length ? `Ya contaste estos, no los repitas: ${recientes.join(' | ')}` : '',
      'Respondé solo con el chiste, sin presentarlo ni explicarlo.'].filter(Boolean).join('\n')
    : ['Contá UN chiste corto y bueno (hasta 3 oraciones), con humor argentino, apto para cualquiera.',
      recientes.length ? `No repitas estos: ${recientes.join(' | ')}` : '', 'Respondé solo con el chiste.'].filter(Boolean).join('\n');
  let texto = '';
  try { const r = await preguntar([{ role: 'system', content: sistema }, { role: 'user', content: negro ? 'Contame uno bien negro.' : 'Contame un chiste.' }]); texto = String((r && r.texto) || '').trim().replace(/^["“]|["”]$/g, ''); } catch {}
  if (seNego(texto)) {
    // Sin modelo (o se negó): uno de los anotados que no se haya contado hace poco.
    const ya = new Set(recientes);
    const propio = azar(d.propios.filter((p) => !ya.has(clave(p.t).slice(0, 40))), 1)[0] || azar(d.propios, 1)[0];
    texto = propio ? propio.t : (negro ? 'Hoy no se me ocurre ninguno a la altura. Anotame algunos y subo la vara.' : 'Hoy no se me ocurre ninguno. Probá en un rato.');
  }
  d.contados = [...d.contados, clave(texto).slice(0, 40)].slice(-60);
  escribir(d);
  return texto;
}

module.exports = { modo, activo, anotar, contar };
