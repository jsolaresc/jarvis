// Pruebas del servidor del celular (src/main/celular.js): vincular, tokens, permisos, clips y Tailscale (de mentira).
// Uso: node pruebas/prueba-celular.js
const os = require('os');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

process.env.JARVIS_DATOS = fs.mkdtempSync(path.join(os.tmpdir(), 'jarvis-celular-'));
// Un "tailscale" de mentira: lee qué contestar de variables de entorno.
const falso = path.join(process.env.JARVIS_DATOS, 'tailscale-falso.js');
fs.writeFileSync(falso, `#!/usr/bin/env node
const a = process.argv.slice(2).join(' ');
const modo = require('fs').readFileSync(process.env.TS_MODO, 'utf8').trim();
const log = process.env.TS_LOG; require('fs').appendFileSync(log, a + '\\n');
if (modo === 'nosesion' && a.startsWith('status')) { console.log(JSON.stringify({ BackendState: 'NeedsLogin', Self: {} })); process.exit(0); }
if (a === 'status --json') { console.log(JSON.stringify({ BackendState: 'Running', Self: { DNSName: 'pc-casa.tail1234.ts.net.', TailscaleIPs: ['100.101.102.103'] } })); process.exit(0); }
if (a === 'serve status --json') { console.log(require('fs').existsSync(process.env.TS_PUBLICADO) ? JSON.stringify({ Web: { 'pc-casa.tail1234.ts.net:443': { Handlers: { '/': { Proxy: 'http://127.0.0.1:' + process.env.TS_PUERTO } } } } }) : '{}'); process.exit(0); }
if (a.startsWith('serve --bg')) {
  if (modo === 'sinhttps') { console.log('Serve is not enabled on your tailnet.\\nTo enable, visit:\\n\\n         https://login.tailscale.com/f/serve?node=abc123\\n'); setTimeout(() => {}, 60000); return; }
  if (modo === 'denegado') { console.error('Access denied: serve config denied'); process.exit(1); }
  require('fs').writeFileSync(process.env.TS_PUBLICADO, '1'); console.log('Available within your tailnet:'); process.exit(0);
}
if (a === 'serve --https=443 off') { try { require('fs').unlinkSync(process.env.TS_PUBLICADO); } catch {} process.exit(0); }
process.exit(2);
`);
fs.chmodSync(falso, 0o755);
process.env.JARVIS_TAILSCALE = falso;
process.env.TS_MODO = path.join(process.env.JARVIS_DATOS, 'ts-modo');
process.env.TS_LOG = path.join(process.env.JARVIS_DATOS, 'ts-log');
process.env.TS_PUBLICADO = path.join(process.env.JARVIS_DATOS, 'ts-publicado');
const modoTs = (m) => fs.writeFileSync(process.env.TS_MODO, m);
modoTs('ok');

const celular = require('../src/main/celular');

const pruebas = [];
const prueba = (nombre, fn) => pruebas.push([nombre, fn]);

// Lo que haría main.js, de mentira.
const hecho = [];
const clipFalso = path.join(process.env.JARVIS_DATOS, 'clip.mp4');
fs.writeFileSync(clipFalso, Buffer.alloc(5000, 7));
const audioFalso = path.join(process.env.JARVIS_DATOS, 'tema.mp3');
fs.writeFileSync(audioFalso, Buffer.alloc(300, 3));
celular.configurar({
  texto: async (t, q) => { hecho.push(['texto', t, q.id]); return { texto: `Dijiste: ${t}`, espera: false }; },
  accion: async (b, q) => { hecho.push(['accion', b.tipo, q.id]); return `Hecho ${b.tipo}`; },
  estado: () => ({ pc: 'Jarvis', modo: 'normal', rutinas: [{ id: 'r1', nombre: 'Modo juego' }] }),
  archivos: () => [{ archivo: clipFalso, nombre: 'clip.mp4', tipo: 'clip', carpeta: 'Valheim', bytes: 5000, fecha: Date.now() }, { archivo: audioFalso, nombre: 'tema.mp3', tipo: 'audio', carpeta: 'Audio', bytes: 300, fecha: Date.now() - 1000 }],
  recortar: async (a, t) => { hecho.push(['recortar', path.basename(a), t.desde, t.hasta, t.reemplazar, JSON.stringify(t.edicion)]); return 'Recortado'; },
  enviarRecorte: async (a, t, c) => { hecho.push(['enviarRecorte', path.basename(a), c, JSON.stringify(t.edicion)]); return `Recorte a ${c}`; },
  renombrarClip: (a, n) => { hecho.push(['renombrar', path.basename(a), n]); return path.join(path.dirname(a), `${n}.mp4`); },
  anotar: (t) => { hecho.push(['anotar', t]); },
  perfil: () => ({ nombre: 'Joaquín', ciudad: 'Buenos Aires' }),
  iaParaCelular: async () => [{ id: 'groq', nombre: 'Groq', base: 'https://api.groq.com/openai/v1', clave: 'gsk_prueba', modelos: ['openai/gpt-oss-120b'] }],
  notificacionDelCelular: (n, q) => { hecho.push(['noti', n.app, n.titulo, n.texto, q.id]); return 'avisar'; },
  miniatura: async () => `data:image/jpeg;base64,${Buffer.from('jpg-de-mentira').toString('base64')}`,
  enviarArchivo: async (a, c) => { hecho.push(['enviarArchivo', path.basename(a), c, fs.existsSync(a) ? fs.readFileSync(a).length : -1]); return `Mandado a ${c}`; },
  // yt-dlp de mentira: "baja" al toque a la carpeta pedida.
  descargar: async (p) => {
    const id = ++descargasFalsas.n;
    const carpeta = p.carpeta || path.join(process.env.JARVIS_DATOS, 'Descargas');
    fs.mkdirSync(carpeta, { recursive: true });
    const archivo = path.join(carpeta, p.modo === 'audio' ? 'Tema [abc].mp3' : 'Video [abc].mp4');
    descargasFalsas[id] = { id, modo: p.modo, estado: 'bajando', pct: 40, nombre: '', archivo: '', para: p.para };
    setTimeout(() => { fs.writeFileSync(archivo, Buffer.alloc(1234, 1)); Object.assign(descargasFalsas[id], { estado: 'listo', pct: 100, nombre: 'Video', archivo }); }, 200);
    hecho.push(['descargar', p.url, p.para, p.modo]);
    return { id, texto: 'Listo, empiezo a descargar el video.' };
  },
  descarga: (id) => descargasFalsas[id] || null,
  guardarSubida: async (ruta, nombre) => { const destino = path.join(process.env.JARVIS_DATOS, 'Descargas', 'Del celular', nombre); fs.mkdirSync(path.dirname(destino), { recursive: true }); fs.copyFileSync(ruta, destino); return `Guardado ${nombre}`; },
});
const descargasFalsas = { n: 0 };

let base = '';
const pedir = (ruta, { metodo = 'GET', cuerpo, token, host, headers = {} } = {}) => fetch(base + ruta, {
  method: metodo, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(cuerpo ? { 'Content-Type': 'application/json' } : {}), ...(host ? { Host: host } : {}), ...headers },
  body: cuerpo ? JSON.stringify(cuerpo) : undefined,
});
const jsonDe = async (r) => ({ status: r.status, dato: await r.json().catch(() => ({})) });
let token = '';

prueba('escucha solo en 127.0.0.1 y sirve la app con cabeceras de seguridad', async () => {
  const p = await celular.iniciar(0);
  base = `http://127.0.0.1:${p}`;
  process.env.TS_PUERTO = String(p);
  assert.strictEqual(await celular.iniciar(0), p, 'iniciar dos veces no abre otro');
  const r = await pedir('/');
  assert.strictEqual(r.status, 200);
  assert.match(await r.text(), /Vinculá este celular/);
  assert.match(r.headers.get('content-security-policy'), /default-src 'self'/);
  assert.strictEqual(r.headers.get('x-frame-options'), 'DENY');
  for (const a of ['/app.js', '/app.css', '/sw.js', '/manifest.webmanifest', '/icono-192.png', '/icono.png']) assert.strictEqual((await pedir(a)).status, 200, a);
  assert.strictEqual((await pedir('/manifest.webmanifest')).headers.get('content-type'), 'application/manifest+json');
  assert.strictEqual((await pedir('/..%2f..%2fpackage.json')).status, 404);
  assert.strictEqual((await pedir('/%2e%2e/main/celular.js')).status, 404);
  assert.strictEqual((await pedir('/', { metodo: 'POST' })).status, 405);
  // ¿escucha solo en esta PC? En otra IP de la máquina no tiene que contestar.
  const otra = Object.values(os.networkInterfaces()).flat().find((i) => i && i.family === 'IPv4' && !i.internal);
  if (otra) await assert.rejects(() => fetch(`http://${otra.address}:${p}/api/hola`, { signal: AbortSignal.timeout(1500) }));
});

prueba('rechaza nombres que no son esta PC ni Tailscale (DNS rebinding)', async () => {
  const conHost = (host) => new Promise((ok, mal) => { const u = new URL(base); require('http').get({ hostname: u.hostname, port: u.port, path: '/api/hola', headers: { Host: host } }, (r) => { r.resume(); ok(r.statusCode); }).on('error', mal); });
  assert.strictEqual(await conHost('malo.com'), 421);
  assert.strictEqual(await conHost('pc-casa.tail1234.ts.net'), 200);
  assert.strictEqual(await conHost('localhost:47820'), 200);
  assert.strictEqual(celular._anfitrionValido('100.101.102.103:443'), true);
  assert.strictEqual(celular._anfitrionValido('100.200.1.1'), false, 'fuera del rango de Tailscale');
  assert.strictEqual(celular._anfitrionValido('192.168.0.10'), false);
  assert.strictEqual(celular._anfitrionValido('ts.net.malo.com'), false);
});

prueba('sin token no se puede hacer nada', async () => {
  const h = await jsonDe(await pedir('/api/hola'));
  assert.deepStrictEqual([h.status, h.dato.jarvis, h.dato.vinculado], [200, true, false]);
  for (const [ruta, metodo] of [['/api/estado', 'GET'], ['/api/texto', 'POST'], ['/api/accion', 'POST'], ['/api/clips', 'GET'], ['/api/archivos', 'GET'], ['/api/descargas', 'POST'], ['/api/descargas', 'GET'], ['/api/subir', 'POST'], ['/api/desvincular', 'POST']]) {
    assert.strictEqual((await pedir(ruta, { metodo, cuerpo: metodo === 'POST' ? { texto: 'x', tipo: 'rutina' } : undefined })).status, 401, ruta);
  }
  assert.strictEqual((await pedir('/api/estado', { token: 'a'.repeat(43) })).status, 401);
  assert.deepStrictEqual(hecho, []);
});

prueba('vincular: código de 6 cifras, de un solo uso, con intentos limitados', async () => {
  let r = await jsonDe(await pedir('/api/vincular', { metodo: 'POST', cuerpo: { codigo: '123456' } }));
  assert.strictEqual(r.status, 410, 'sin código vigente');
  const { codigo } = celular.nuevoCodigo();
  assert.match(codigo, /^\d{6}$/);
  const malo = codigo === '000000' ? '000001' : '000000';
  r = await jsonDe(await pedir('/api/vincular', { metodo: 'POST', cuerpo: { codigo: malo } }));
  assert.deepStrictEqual([r.status, /Te quedan 4/.test(r.dato.error)], [403, true]);
  r = await jsonDe(await pedir('/api/vincular', { metodo: 'POST', cuerpo: { codigo: `${codigo.slice(0, 3)} ${codigo.slice(3)}`, nombre: 'Moto <b>G</b>' } }));
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.dato.nombre, 'Moto bG/b', 'el nombre se limpia');
  token = r.dato.token;
  assert.ok(token.length >= 40);
  // El token no queda escrito en la PC: solo su hash.
  const guardado = fs.readFileSync(path.join(process.env.JARVIS_DATOS, 'celular.json'), 'utf8');
  assert.ok(!guardado.includes(token));
  assert.ok(guardado.includes(celular._hashDe(token)));
  // El mismo código no sirve dos veces.
  r = await jsonDe(await pedir('/api/vincular', { metodo: 'POST', cuerpo: { codigo } }));
  assert.strictEqual(r.status, 410);
  // Cinco errores anulan el código.
  const otro = celular.nuevoCodigo().codigo;
  const mal = otro === '999999' ? '999998' : '999999';
  for (let i = 0; i < 4; i++) assert.strictEqual((await pedir('/api/vincular', { metodo: 'POST', cuerpo: { codigo: mal } })).status, 403);
  assert.strictEqual((await pedir('/api/vincular', { metodo: 'POST', cuerpo: { codigo: mal } })).status, 410);
  assert.strictEqual((await pedir('/api/vincular', { metodo: 'POST', cuerpo: { codigo: otro } })).status, 410, 'ni siquiera el bueno, después de anularse');
  assert.strictEqual(celular.codigoVigente(), null);
});

prueba('con token: estado, escribirle a Jarvis y acciones permitidas', async () => {
  const e = await jsonDe(await pedir('/api/estado', { token }));
  assert.strictEqual(e.status, 200);
  assert.strictEqual(e.dato.pc, 'Jarvis');
  assert.strictEqual(e.dato.yo.nombre, 'Moto bG/b');
  assert.ok(!JSON.stringify(e.dato).includes('hash'));
  const h = await jsonDe(await pedir('/api/hola', { token }));
  assert.strictEqual(h.dato.vinculado, true);
  const t = await jsonDe(await pedir('/api/texto', { metodo: 'POST', token, cuerpo: { texto: '  poné música  ' } }));
  assert.deepStrictEqual([t.status, t.dato.texto], [200, 'Dijiste: poné música']);
  assert.strictEqual((await pedir('/api/texto', { metodo: 'POST', token, cuerpo: { texto: '   ' } })).status, 400);
  const a = await jsonDe(await pedir('/api/accion', { metodo: 'POST', token, cuerpo: { tipo: 'rutina', id: 'r1' } }));
  assert.deepStrictEqual([a.status, a.dato.texto], [200, 'Hecho rutina']);
  for (const tipo of ['abrir', 'cerrar', 'casa', 'decir', '__proto__', undefined]) assert.strictEqual((await pedir('/api/accion', { metodo: 'POST', token, cuerpo: { tipo } })).status, 400, `no se puede: ${tipo}`);
  assert.strictEqual((await pedir('/api/accion', { metodo: 'POST', token, cuerpo: { tipo: 'x', relleno: 'a'.repeat(70000) } })).status, 413);
  const malArmado = await fetch(`${base}/api/texto`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: '{no es json' });
  assert.strictEqual(malArmado.status, 400);
  assert.ok(hecho.some((x) => x[0] === 'texto' && x[1] === 'poné música'));
});

prueba('modo casa (app de Android): solo /api, solo IPs privadas, con permisos para la app y el mismo token', async () => {
  const pc = await celular.iniciarCasa(0, '127.0.0.1');
  assert.strictEqual(celular.puertoCasa(), pc);
  const casa = (ruta, { metodo = 'GET', host = `192.168.0.10:${pc}`, origen = 'https://localhost', tok, cuerpo } = {}) => new Promise((ok, mal) => {
    const datos = cuerpo ? JSON.stringify(cuerpo) : '';
    const q = require('http').request({ hostname: '127.0.0.1', port: pc, path: ruta, method: metodo, headers: { Host: host, ...(origen ? { Origin: origen } : {}), ...(tok ? { Authorization: `Bearer ${tok}` } : {}), ...(cuerpo ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(datos) } : {}) } }, (r) => {
      let t = ''; r.on('data', (c) => { t += c; }); r.on('end', () => { let dato = {}; try { dato = JSON.parse(t); } catch {} ok({ status: r.statusCode, cab: r.headers, dato }); });
    });
    q.on('error', mal); q.end(datos);
  });
  // Quién es esta PC (para que la app la reconozca aunque cambie la IP).
  const hola = await casa('/api/hola');
  assert.strictEqual(hola.status, 200);
  assert.strictEqual(hola.cab['access-control-allow-origin'], 'https://localhost');
  assert.match(hola.dato.pc.id, /^[a-f0-9]{16}$/);
  assert.strictEqual(hola.dato.pc.id, celular.idPC(), 'el id no cambia');
  assert.ok(hola.dato.version);
  // Antes de un pedido con token, el navegador pregunta (OPTIONS).
  const pre = await casa('/api/estado', { metodo: 'OPTIONS' });
  assert.strictEqual(pre.status, 204);
  assert.match(pre.cab['access-control-allow-headers'], /Authorization/);
  // Otra página no recibe permisos.
  assert.strictEqual((await casa('/api/hola', { origen: 'https://malo.com' })).cab['access-control-allow-origin'], undefined);
  // Nombres (DNS rebinding) y direcciones que no son de una casa: afuera.
  assert.strictEqual((await casa('/api/hola', { host: `malo.com:${pc}` })).status, 421);
  assert.strictEqual((await casa('/api/hola', { host: `pc-casa.tail1234.ts.net` })).status, 421);
  assert.strictEqual((await casa('/api/hola', { host: `8.8.8.8:${pc}` })).status, 421);
  for (const ip of ['10.0.0.5', '172.16.3.4', '172.31.255.1', '192.168.1.200']) assert.strictEqual(celular._anfitrionCasa(`${ip}:${pc}`), true, ip);
  for (const ip of ['172.32.0.1', '100.101.102.103', '127.0.0.1', 'localhost']) assert.strictEqual(celular._anfitrionCasa(ip), false, ip);
  // La cáscara no se sirve en la red: la app trae la suya.
  assert.strictEqual((await casa('/')).status, 404);
  assert.strictEqual((await casa('/app.js')).status, 404);
  // Sin token, nada; con el token de siempre, todo igual que por Tailscale.
  assert.strictEqual((await casa('/api/estado')).status, 401);
  const est = await casa('/api/estado', { tok: token });
  assert.strictEqual(est.status, 200);
  assert.strictEqual(est.cab['access-control-allow-origin'], 'https://localhost');
  // Inicio y avisos: solo con token.
  assert.strictEqual((await casa('/api/avisos')).status, 401);
  const av = await casa('/api/avisos', { tok: token });
  assert.deepStrictEqual([av.status, Array.isArray(av.dato.avisos)], [200, true]);
  assert.strictEqual((await casa('/api/inicio', { tok: token })).status, 200);
  // Vincular desde la app en la red de casa.
  const { codigo } = celular.nuevoCodigo();
  const v = await casa('/api/vincular', { metodo: 'POST', cuerpo: { codigo, nombre: 'App Android' } });
  assert.strictEqual(v.status, 200);
  assert.strictEqual((await casa('/api/estado', { tok: v.dato.token })).status, 200);
  celular.revocar(v.dato.id);
  await celular.detenerCasa();
  assert.strictEqual(celular.puertoCasa(), 0);
});

prueba('clips: lista con enlaces propios, video por partes y miniatura', async () => {
  const { dato } = await jsonDe(await pedir('/api/clips', { token }));
  const c = dato.clips[0];
  assert.strictEqual(c.nombre, 'clip.mp4');
  assert.ok(!JSON.stringify(dato).includes(process.env.JARVIS_DATOS), 'no muestra rutas de la PC');
  const v = await fetch(base + c.ver, { headers: { Range: 'bytes=100-199' } });
  assert.deepStrictEqual([v.status, v.headers.get('content-range'), (await v.arrayBuffer()).byteLength], [206, 'bytes 100-199/5000', 100]);
  const m = await fetch(base + c.miniatura);
  assert.deepStrictEqual([m.status, m.headers.get('content-type'), Buffer.from(await m.arrayBuffer()).toString()], [200, 'image/jpeg', 'jpg-de-mentira']);
  assert.strictEqual((await fetch(`${base}/api/archivo/${'a'.repeat(24)}/x.mp4`)).status, 404, 'un enlace inventado no anda');
  const env = await jsonDe(await pedir('/api/clips/enviar', { metodo: 'POST', token, cuerpo: { id: c.id, contacto: 'Tomi' } }));
  assert.deepStrictEqual([env.status, env.dato.texto], [200, 'Mandado a Tomi']);
  assert.strictEqual((await pedir('/api/clips/enviar', { metodo: 'POST', token, cuerpo: { id: 'nada', contacto: 'Tomi' } })).status, 404);
  base.clipVer = c.ver;
  pruebas.verClip = c.ver;
});

prueba('editar clips desde el celular: recortar con formato y velocidad, reemplazar, mandar el recorte y renombrar', async () => {
  const { dato } = await jsonDe(await pedir('/api/clips', { token }));
  const id = dato.clips[0].id;
  hecho.length = 0;
  const r1 = await jsonDe(await pedir('/api/archivos/recortar', { metodo: 'POST', token, cuerpo: { id, desde: 1, hasta: 4, reemplazar: true, edicion: { formato: 'vertical', encuadre: 0.3, velocidad: 2, quitar: [[1, 2]] } } }));
  assert.strictEqual(r1.dato.texto, 'Recortado');
  assert.deepStrictEqual(hecho[0], ['recortar', 'clip.mp4', 1, 4, true, JSON.stringify({ formato: 'vertical', encuadre: 0.3, velocidad: 2 })], 'solo pasa lo permitido');
  const r2 = await jsonDe(await pedir('/api/archivos/recortar', { metodo: 'POST', token, cuerpo: { id, desde: 0, hasta: 2, contacto: 'Nico' } }));
  assert.strictEqual(r2.dato.texto, 'Recorte a Nico');
  assert.strictEqual((await pedir('/api/archivos/recortar', { metodo: 'POST', token, cuerpo: { id, desde: 0, hasta: 0.2 } })).status, 400);
  const r3 = await jsonDe(await pedir('/api/archivos/renombrar', { metodo: 'POST', token, cuerpo: { id, nombre: 'Ace en Inferno' } }));
  assert.ok(/Ace en Inferno/.test(r3.dato.texto));
  assert.strictEqual((await pedir('/api/archivos/renombrar', { metodo: 'POST', token, cuerpo: { id: 'nada', nombre: 'x' } })).status, 404);
});

prueba('avisos del celular en la PC: llegan con la app y lo que dice', async () => {
  hecho.length = 0;
  const r = await jsonDe(await pedir('/api/notificaciones', { metodo: 'POST', token, cuerpo: { app: 'Mercado Pago', titulo: 'Te transfirieron', texto: '$ 1.000' } }));
  assert.deepStrictEqual([r.status, r.dato.accion], [200, 'avisar']);
  assert.deepStrictEqual(hecho[0].slice(0, 4), ['noti', 'Mercado Pago', 'Te transfirieron', '$ 1.000']);
  assert.strictEqual((await pedir('/api/notificaciones', { metodo: 'POST', token, cuerpo: { app: '' } })).status, 400);
  assert.strictEqual((await pedir('/api/notificaciones', { metodo: 'POST', cuerpo: { app: 'X', texto: 'y' } })).status, 401, 'sin token, nada');
});

prueba('el cerebro del celular recibe las claves; la PC le encarga descargas', async () => {
  const ia = await jsonDe(await pedir('/api/ia', { token }));
  assert.deepStrictEqual(ia.dato.proveedores.map((p) => [p.id, p.modelos[0]]), [['groq', 'openai/gpt-oss-120b']]);
  assert.deepStrictEqual(ia.dato.perfil, { nombre: 'Joaquín', ciudad: 'Buenos Aires' }, 'también el nombre y la ciudad');
  const n = celular.encargarDescarga({ url: 'https://youtu.be/abc', modo: 'audio' });
  assert.ok(n >= 1);
  const e1 = await jsonDe(await pedir('/api/estado', { token }));
  assert.deepStrictEqual(e1.dato.encargos.map((x) => [x.url, x.modo]), [['https://youtu.be/abc', 'audio']]);
  const e2 = await jsonDe(await pedir('/api/estado', { token }));
  assert.deepStrictEqual(e2.dato.encargos, [], 'se entrega una sola vez');
});

prueba('archivos de la PC: clips y audios, con enlaces y sin rutas', async () => {
  const { dato } = await jsonDe(await pedir('/api/archivos', { token }));
  assert.deepStrictEqual(dato.archivos.map((x) => [x.nombre, x.tipo]), [['clip.mp4', 'clip'], ['tema.mp3', 'audio']]);
  assert.strictEqual(dato.archivos[1].miniatura, '', 'los audios no tienen miniatura');
  const a = await fetch(base + dato.archivos[1].ver);
  assert.deepStrictEqual([a.status, a.headers.get('content-type'), (await a.arrayBuffer()).byteLength], [200, 'audio/mpeg', 300]);
  const env = await jsonDe(await pedir('/api/archivos/enviar', { metodo: 'POST', token, cuerpo: { id: dato.archivos[1].id, contacto: 'Yo' } }));
  assert.strictEqual(env.dato.texto, 'Mandado a Yo');
  assert.ok(!JSON.stringify(dato).includes(process.env.JARVIS_DATOS));
});

prueba('descargar para el celular: la PC baja, el celular se lo lleva y la PC lo borra', async () => {
  const r = await jsonDe(await pedir('/api/descargas', { metodo: 'POST', token, cuerpo: { url: 'https://youtu.be/xyz', modo: 'video', calidad: '720', para: 'celular' } }));
  assert.strictEqual(r.status, 200);
  assert.strictEqual(hecho.at(-1)[2], 'celular');
  let lista = (await jsonDe(await pedir('/api/descargas', { token }))).dato.descargas;
  assert.deepStrictEqual([lista[0].estado, lista[0].pct, lista[0].bajar], ['bajando', 40, undefined]);
  await new Promise((ok) => setTimeout(ok, 350));
  lista = (await jsonDe(await pedir('/api/descargas', { token }))).dato.descargas;
  assert.strictEqual(lista[0].estado, 'listo');
  assert.ok(lista[0].bajar, 'trae el enlace para llevárselo');
  const v = await fetch(base + lista[0].bajar);
  assert.strictEqual((await v.arrayBuffer()).byteLength, 1234);
  const archivo = descargasFalsas[r.dato.id].archivo;
  assert.ok(archivo.startsWith(celular.TEMP_DESCARGAS()), 'quedó en la carpeta temporal');
  assert.strictEqual((await pedir('/api/descargas/recibido', { metodo: 'POST', token, cuerpo: { id: r.dato.id } })).status, 200);
  assert.strictEqual(fs.existsSync(archivo), false, 'la PC lo borró');
  assert.strictEqual((await jsonDe(await pedir('/api/descargas', { token }))).dato.descargas.length, 0);
  // Para la PC: queda en Descargas y no trae enlace para llevárselo.
  const r2 = await jsonDe(await pedir('/api/descargas', { metodo: 'POST', token, cuerpo: { url: 'https://youtu.be/xyz', modo: 'audio', para: 'pc' } }));
  await new Promise((ok) => setTimeout(ok, 350));
  lista = (await jsonDe(await pedir('/api/descargas', { token }))).dato.descargas;
  assert.deepStrictEqual([lista[0].id, lista[0].estado, lista[0].bajar, lista[0].para], [r2.dato.id, 'listo', undefined, 'pc']);
  assert.strictEqual(fs.existsSync(descargasFalsas[r2.dato.id].archivo), true);
  assert.strictEqual((await pedir('/api/descargas', { metodo: 'POST', token, cuerpo: { url: '' } })).status, 400);
  assert.strictEqual((await pedir('/api/descargas/recibido', { metodo: 'POST', token, cuerpo: { id: 999 } })).status, 404);
});

prueba('subir del celular: a la PC o para mandarlo, y se borra lo temporal', async () => {
  const cuerpo = Buffer.alloc(70000, 5); // más que el tope de los pedidos comunes
  let r = await fetch(`${base}/api/subir?destino=pc&nombre=${encodeURIComponent('../../malo:video?.mp4')}`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: cuerpo });
  assert.strictEqual(r.status, 200, await r.clone().text());
  assert.strictEqual((await r.json()).texto, 'Guardado malo video .mp4');
  assert.strictEqual(fs.readFileSync(path.join(process.env.JARVIS_DATOS, 'Descargas', 'Del celular', 'malo video .mp4')).length, 70000);
  r = await fetch(`${base}/api/subir?destino=enviar&contacto=Nico&nombre=nota.m4a`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: Buffer.alloc(900, 1) });
  assert.strictEqual(r.status, 200);
  assert.deepStrictEqual(hecho.at(-1), ['enviarArchivo', 'nota.m4a', 'Nico', 900]);
  r = await fetch(`${base}/api/subir?destino=enviar&nombre=x.mp4`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: Buffer.alloc(10) });
  assert.strictEqual(r.status, 400, 'mandar sin contacto');
  assert.deepStrictEqual(fs.readdirSync(celular.TEMP_SUBIDAS()), [], 'no queda nada temporal');
  assert.strictEqual(celular._nombreSubido('CON.mp4').startsWith('archivo-'), true);
  assert.strictEqual(celular._nombreSubido('..'), celular._nombreSubido('..').startsWith('archivo-') ? celular._nombreSubido('..') : 'x');
  // Lo temporal viejo se borra solo.
  const viejo = path.join(celular.TEMP_DESCARGAS(), 'viejo');
  fs.mkdirSync(viejo, { recursive: true });
  const nuevo = path.join(celular.TEMP_DESCARGAS(), 'nuevo');
  fs.mkdirSync(nuevo, { recursive: true });
  const hace2dias = (Date.now() - 48 * 3600000) / 1000;
  fs.utimesSync(viejo, hace2dias, hace2dias);
  celular.limpiarTemporales();
  assert.deepStrictEqual([fs.existsSync(viejo), fs.existsSync(nuevo)], [false, true]);
});

prueba('novedades: la app espera y recibe lo nuevo al instante', async () => {
  const { dato: e } = await jsonDe(await pedir('/api/estado', { token }));
  const t0 = Date.now();
  const espera = jsonDe(await Promise.all([pedir(`/api/novedades?desde=${e.novedad}`, { token }), new Promise((r) => setTimeout(() => { celular.publicar('aviso', { texto: 'hola' }); r(); }, 300))]).then((x) => x[0]));
  const r = await espera;
  assert.ok(Date.now() - t0 < 3000);
  assert.deepStrictEqual([r.dato.eventos.length, r.dato.eventos[0].tipo, r.dato.eventos[0].dato.texto], [1, 'aviso', 'hola']);
});

prueba('desvincular desde la PC corta el acceso al instante (también a los clips)', async () => {
  const [d] = celular.dispositivos();
  assert.ok(d && d.id && !('hash' in d));
  celular.renombrar(d.id, 'Celu de prueba');
  assert.strictEqual(celular.dispositivos()[0].nombre, 'Celu de prueba');
  celular.revocar(d.id);
  assert.strictEqual((await pedir('/api/estado', { token })).status, 401);
  assert.strictEqual((await fetch(base + pruebas.verClip)).status, 404, 'el enlace del clip muere con el aparato');
  assert.throws(() => celular.revocar(d.id), /ya no estaba vinculado/);
});

prueba('el celular se puede desvincular solo', async () => {
  celular.nuevoCodigo();
  const { codigo } = celular.codigoVigente();
  const { dato } = await jsonDe(await pedir('/api/vincular', { metodo: 'POST', cuerpo: { codigo, nombre: 'Otro' } }));
  assert.strictEqual((await pedir('/api/desvincular', { metodo: 'POST', token: dato.token })).status, 200);
  assert.strictEqual((await pedir('/api/estado', { token: dato.token })).status, 401);
  assert.deepStrictEqual(celular.dispositivos(), []);
});

prueba('archivos de la PC: listar, bajar, subir, abrir y no salirse de la carpeta', async () => {
  const comp = path.join(process.env.JARVIS_DATOS, 'Compartida'); const afuera = path.join(process.env.JARVIS_DATOS, 'secreto.txt');
  fs.mkdirSync(path.join(comp, 'Sub'), { recursive: true });
  fs.writeFileSync(path.join(comp, 'hola.txt'), 'hola mundo'); fs.writeFileSync(path.join(comp, '.oculto'), 'x'); fs.writeFileSync(afuera, 'no');
  try { fs.symlinkSync(afuera, path.join(comp, 'atajo.txt')); } catch {}
  const { codigo } = celular.nuevoCodigo();
  const token = (await jsonDe(await pedir('/api/vincular', { metodo: 'POST', cuerpo: { codigo, nombre: 'Archivos' } }))).dato.token;
  const abiertos = []; const remotos = [];
  celular.configurar({ carpetas: () => [{ id: 'c1', nombre: 'Compartida', ruta: comp }], abrirEnPC: async (r) => { abiertos.push(r); return 'Abierto.'; }, guardadoEnPC: () => {}, remoto: async (b) => { remotos.push(b.tipo); return 'ok'; }, despertarPC: () => ({ mac: 'aa:bb:cc:dd:ee:ff', broadcast: '192.168.0.255' }) });
  let r = await jsonDe(await pedir('/api/pc-archivos', { token }));
  if (!r.dato.carpetas) throw new Error(JSON.stringify(r));
  assert.deepStrictEqual(r.dato.carpetas, [{ id: 'c1', nombre: 'Compartida' }]);
  r = await jsonDe(await pedir('/api/pc-archivos/lista?c=c1', { token }));
  assert.strictEqual(r.status, 200);
  const nombres = (r.dato.entradas || r.dato.lista || r.dato).map ? (r.dato.entradas || r.dato.lista || r.dato).map((e) => e.nombre) : [];
  assert.strictEqual(nombres[0], 'Sub', 'carpetas primero');
  assert.ok(nombres.includes('hola.txt') && !nombres.includes('.oculto'), nombres.join());
  let b = await pedir(`/api/pc-archivos/bajar?c=c1&r=${encodeURIComponent('hola.txt')}`, { token });
  assert.strictEqual(await b.text(), 'hola mundo');
  assert.match(b.headers.get('content-disposition'), /attachment/);
  for (const malo of ['../secreto.txt', '..%2Fsecreto.txt', 'atajo.txt', '/etc/passwd']) {
    b = await pedir(`/api/pc-archivos/bajar?c=c1&r=${encodeURIComponent(malo)}`, { token });
    assert.ok(b.status >= 400, `${malo} → ${b.status}`); await b.text();
  }
  assert.ok((await pedir('/api/pc-archivos/lista?c=nada', { token })).status >= 400);
  const s = await jsonDe(await fetch(`${base}/api/pc-archivos/subir?c=c1&r=Sub&nombre=${encodeURIComponent('foto.jpg')}`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: Buffer.alloc(2048, 9) }));
  assert.strictEqual(s.status, 200, JSON.stringify(s.dato));
  assert.strictEqual(fs.statSync(path.join(comp, 'Sub', 'foto.jpg')).size, 2048);
  const s2 = await jsonDe(await fetch(`${base}/api/pc-archivos/subir?c=c1&r=Sub&nombre=foto.jpg`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: Buffer.alloc(10, 1) }));
  assert.notStrictEqual(s2.dato.nombre, 'foto.jpg', 'no pisa el que ya estaba');
  assert.strictEqual((await jsonDe(await pedir('/api/pc-archivos/abrir', { metodo: 'POST', token, cuerpo: { c: 'c1', r: 'hola.txt' } }))).status, 200);
  assert.strictEqual(abiertos[0], path.join(comp, 'hola.txt'));
  assert.strictEqual((await jsonDe(await pedir('/api/remoto', { metodo: 'POST', token, cuerpo: { tipo: 'bloquear' } }))).status, 200);
  assert.deepStrictEqual(remotos, ['bloquear']);
  assert.strictEqual((await jsonDe(await pedir('/api/despertar', { token }))).dato.mac, 'aa:bb:cc:dd:ee:ff');
});

prueba('demasiados intentos sin token se frenan', async () => {
  let ultimo = 0;
  for (let i = 0; i < 40; i++) ultimo = (await pedir('/api/estado', { token: `x${'y'.repeat(30)}${i}` })).status;
  assert.strictEqual(ultimo, 429);
});

prueba('Tailscale: detecta la PC, publica Jarvis y explica los problemas', async () => {
  let e = await celular.estadoTailscale();
  assert.deepStrictEqual([e.instalado, e.conectado, e.nombre, e.url, e.publicado], [true, true, 'pc-casa.tail1234.ts.net', 'https://pc-casa.tail1234.ts.net', false]);
  modoTs('sinhttps');
  let r = await celular.publicarEnTailscale();
  assert.strictEqual(r.ok, false);
  assert.strictEqual(r.habilitar, 'https://login.tailscale.com/f/serve?node=abc123');
  modoTs('denegado');
  r = await celular.publicarEnTailscale();
  assert.strictEqual(r.ok, false);
  assert.match(r.texto, /terminal de administrador/);
  assert.strictEqual(r.comando, `tailscale serve --bg --https=443 http://127.0.0.1:${process.env.TS_PUERTO}`);
  modoTs('ok');
  r = await celular.publicarEnTailscale();
  assert.strictEqual(r.ok, true, r.texto);
  assert.match(fs.readFileSync(process.env.TS_LOG, 'utf8'), new RegExp(`serve --bg --yes --https=443 http://127.0.0.1:${process.env.TS_PUERTO}`));
  e = await celular.estadoTailscale();
  assert.strictEqual(e.publicado, true);
  r = await celular.despublicarDeTailscale();
  assert.strictEqual(r.ok, true);
  assert.strictEqual((await celular.estadoTailscale()).publicado, false);
  modoTs('nosesion');
  e = await celular.estadoTailscale();
  assert.deepStrictEqual([e.instalado, e.conectado], [true, false]);
  assert.match(e.texto, /no iniciaste sesión/);
  process.env.JARVIS_TAILSCALE = '/no/existe/tailscale';
  e = await celular.estadoTailscale();
  assert.strictEqual(e.instalado, false);
  process.env.JARVIS_TAILSCALE = falso;
});

prueba('apagado no escucha', async () => {
  await celular.detener();
  assert.strictEqual(celular.puerto(), 0);
  await assert.rejects(() => fetch(`${base}/api/hola`, { signal: AbortSignal.timeout(1500) }));
});

(async () => {
  let fallas = 0;
  for (const [nombre, fn] of pruebas) {
    try { await fn(); console.log(`  ok  ${nombre}`); } catch (e) { fallas++; console.log(`FALLA ${nombre}\n      ${e.stack}`); }
  }
  console.log(fallas ? `\n${fallas} prueba(s) con fallas` : `\n${pruebas.length} pruebas bien`);
  await celular.detener();
  process.exit(fallas ? 1 : 0);
})();
