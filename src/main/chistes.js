// Chistes a pedido ("contame un chiste"). Con el modo fuerte prendido se suben de tono, tomando como ejemplo los que anotó
// el usuario. No figura en Ajustes: se prende y se apaga hablando.
const fs = require('fs');
const path = require('path');
const { DATOS } = require('./config');

const ARCHIVO = () => path.join(process.env.JARVIS_DATOS || DATOS, 'chistes.json');
// Viene prendido. (v2: los archivos de antes guardaban "apagado" sin que nadie lo hubiera elegido, así que se prende una vez.)
const leer = () => {
  try { const d = { activo: true, propios: [], contados: [], ...JSON.parse(fs.readFileSync(ARCHIVO(), 'utf8')) }; if (d.v !== 2) { d.activo = true; d.v = 2; } return d; }
  catch { return { v: 2, activo: true, propios: [], contados: [] }; }
};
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

// Los anotados que se le muestran al modelo como ejemplo: nunca los que mezclan lo sexual con chicos.
const MENORES = /\b(beb[eé]s?|nen[ea]s?|ni[ñn][oa]s?|chic[oa]s?|menor(es)?|hij[oa]s?|infantes?|jard[ií]n|pedof|1[0-7] a[ñn]os|escuela|alumn)/i;
const SEXUAL = /\b(cog|coj|pete|pija|paj|sexo|sexual|viol|tocando|orto|culo|acab|chup|necrof)/i;
const sirveDeEjemplo = (t) => !(MENORES.test(t) && SEXUAL.test(t));
// De base (para cuando todavía no anotaste ninguno): el tono que se busca.
const BASE = [
  'Siempre recuerdo las últimas palabras de mi abuelo: "No sueltes la escalera".',
  'Pedí un aplauso para el asador y me miraron re mal. Nunca más vengo a una cremación.',
  '¿Alguna vez viste correr a un ciego? Él tampoco.',
  'Al fin mi abuela está en las redes. Un barco pesquero encontró su cadáver en la costa.',
  '¿Qué es mejor que ganar una medalla de oro en los Juegos Paralímpicos? Caminar.',
  '¿Cuál es la diferencia entre Jesús y un cuadro de Jesús? Que el cuadro se puede colgar con un solo clavo.',
  '¿En qué se parecen un nene huérfano y uno sin brazos? En que ninguno de los dos puede abrazar a sus padres.',
  '¿Por qué los nenes taiwaneses no creen en Papá Noel? Porque ellos hacen los juguetes.',
  '¿Cuál es la parte más dura de un vegetal? La silla de ruedas.',
  'Mi anterior relación terminó porque no le abrí la puerta del auto. Yo solo nadé para arriba.',
];
const azar = (lista, n) => [...lista].sort(() => Math.random() - 0.5).slice(0, n);
const seNego = (t) => !t || t.length < 12 || /\b(no puedo|lo siento|no me siento|no es apropiado|prefiero no|no voy a|as an ai|i can't|i cannot)\b/i.test(t);

// preguntar(mensajes) → { texto }: el mismo modelo que usa Jarvis para pensar.
async function contar(preguntar, { fuerte = null } = {}) {
  const d = leer();
  const negro = fuerte === null ? d.activo : !!fuerte;
  const recientes = d.contados.slice(-25);
  const propios = d.propios.filter((p) => sirveDeEjemplo(p.t)).map((p) => p.t);
  const ejemplos = azar(propios.length >= 6 ? propios : [...propios, ...BASE], 8).map((t) => `- ${t}`).join('\n');
  const sistema = negro
    ? ['Sos un comediante de humor negro rioplatense, filoso y sin anestesia. Contá UN chiste corto (hasta 3 oraciones), con un remate que sorprenda.',
      'Humor negro de verdad, sin temas prohibidos: muerte, enfermedades, discapacidad, religión, nacionalidades, política, sexo, tragedias, la desgracia ajena. Nadie se salva y nadie tiene trato especial: si se ríe de unos, se ríe de todos por igual.',
      'Que sea fuerte, que haga decir "uh, no" y reírse igual. La gracia está en el ingenio del remate, no en insultar: nada de insultos raciales ni palabras de odio.',
      'El único límite: nada sexual que involucre a menores.',
      `Este es el nivel que le gusta al usuario (mismo estilo, pero subí la vara; nuevos, no los repitas):\n${ejemplos}`,
      'Un chiste blanco, tierno o "de papá" es un error: si no duele un poco, no sirve.',
      recientes.length ? `Ya contaste estos, no los repitas: ${recientes.join(' | ')}` : '',
      'Respondé solo con el chiste, sin presentarlo ni explicarlo.'].filter(Boolean).join('\n')
    : ['Contá UN chiste corto y bueno (hasta 3 oraciones), con humor argentino, apto para cualquiera.',
      recientes.length ? `No repitas estos: ${recientes.join(' | ')}` : '', 'Respondé solo con el chiste.'].filter(Boolean).join('\n');
  let texto = '';
  try { const r = await preguntar([{ role: 'system', content: sistema }, { role: 'user', content: negro ? 'Contame uno bien negro.' : 'Contame un chiste.' }]); texto = String((r && r.texto) || '').trim().replace(/^["“]|["”]$/g, ''); } catch {}
  if (seNego(texto)) {
    // Sin modelo (o se negó): uno de los anotados que no se haya contado hace poco.
    const ya = new Set(recientes);
    const aptos = d.propios.filter((p) => sirveDeEjemplo(p.t));
    const propio = azar(aptos.filter((p) => !ya.has(clave(p.t).slice(0, 40))), 1)[0] || azar(aptos, 1)[0];
    texto = propio ? propio.t : (negro ? 'Hoy no se me ocurre ninguno a la altura. Anotame algunos y subo la vara.' : 'Hoy no se me ocurre ninguno. Probá en un rato.');
  }
  d.contados = [...d.contados, clave(texto).slice(0, 40)].slice(-60);
  escribir(d);
  return texto;
}

// Después de un chiste, la mitad de las veces suena un efecto, cualquiera de todos.
const EFECTOS = ['redoble', 'risas', 'grillos', 'trombon', 'aplausos', 'tada'];
function efecto(azar = Math.random) { return azar() < 0.5 ? EFECTOS[Math.floor(azar() * EFECTOS.length)] : ''; }

module.exports = { modo, activo, anotar, contar, efecto };
