// Clips: "repetición instantánea" propia (como la de NVIDIA, pero que no se desconfigura sola).
// Una ventana oculta (ui/clips.js) captura la pantalla con el sonido de Windows y/o el micrófono y la va entregando en
// pedacitos de unos 6 segundos; acá se guardan los últimos y, cuando se pide un clip, se unen con ffmpeg en un mp4
// dentro de la carpeta del juego. Todo gratis y local; ffmpeg se baja una sola vez (modelos.js) la primera vez.
//
// Límites conocidos: la captura es la de Windows para cualquier programa en ventana o "ventana sin bordes"; un juego en
// pantalla completa exclusiva puede salir negro (en ese caso, pasarlo a ventana sin bordes).
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { leerConfig, panelDeModo, DATOS, leerJSON, guardarJSON } = require('./config');
const modelos = require('./modelos');

const BUFFER = path.join(DATOS, 'clips-buffer');
const TEMPORAL = path.join(DATOS, 'clips-temporal');
const PEDAZO_MS = 6000;
const LIMITE_WHATSAPP = 15.5 * 1024 * 1024;

let elegirFuente = async () => null; // (modo) → { fuenteId, recorte, nombre } | { clips: true } | null si se cancela
let abrirVentana = async () => { throw new Error('Los clips no están listos.'); };
let ordenar = () => {};
let avisarUsuario = () => {};
let alCambiarGrabacion = () => {}; // empezó, se pausó o terminó una grabación a pedido (los ojos del notch lo muestran)
let anotar = () => {}; // deja un renglón en datos/errores.log
let pedazos = []; // { archivo, inicio, fin, audio }
let muestras = []; // { t, proceso, producto, titulo }: qué programa estaba al frente
let espiaPrimerPlano = null;
let activa = false;
let encendiendo = null;
let esperaPedazo = [];
let ultimoClip = null; // { archivo, juego, segundos }
let grabacion = null; // { archivo, inicio, pausado, audio, juego, escritura }
let estadoVentana = {};
let ultimoError = '';
let trabajando = false;

function configurar(f) {
  if (f.abrirVentana) abrirVentana = f.abrirVentana;
  if (f.ordenar) ordenar = f.ordenar;
  if (f.elegirFuente) elegirFuente = f.elegirFuente;
  if (f.avisar) avisarUsuario = f.avisar;
  if (f.anotar) anotar = f.anotar;
  if (f.alCambiarGrabacion) alCambiarGrabacion = f.alCambiarGrabacion;
}
const cfg = () => leerConfig().clips;
const modoActual = () => { const c = leerConfig(); return (c.modos || []).find((m) => m.id === c.modo); };
// En pausa mientras la PC está bloqueada o suspendida (no tiene sentido grabar la pantalla de bloqueo, y ahorra placa de video).
let enPausaPorBloqueo = false;
const permitidoAhora = () => !!cfg().activo && panelDeModo(modoActual()).clips && !enPausaPorBloqueo;
function pausarPorBloqueo(si) {
  if (si && cfg().pausarBloqueada === false) return Promise.resolve();
  if (si && grabacion) return Promise.resolve(); // una grabación a mano sigue
  enPausaPorBloqueo = !!si;
  return sincronizar();
}

// ---------- ffmpeg ----------
let huerfanosLimpios = false;
function rutaFfmpeg() {
  if (process.env.JARVIS_FFMPEG) return process.env.JARVIS_FFMPEG;
  const r = modelos.rutas('ffmpeg');
  return r ? r.modelo : null;
}
async function asegurarFfmpeg() {
  let ruta = rutaFfmpeg();
  if (!ruta) {
    await modelos.bajar('ffmpeg'); // la primera vez baja ~80 MB
    ruta = rutaFfmpeg();
    if (!ruta) throw new Error('No pude preparar la herramienta de video (ffmpeg).');
  }
  if (!huerfanosLimpios) { huerfanosLimpios = true; limpiarHuerfanos(ruta); }
  return ruta;
}
const hijosFfmpeg = new Set();
function matarFfmpeg() { for (const h of hijosFfmpeg) { try { h.kill(); } catch {} } hijosFfmpeg.clear(); }
// Si Jarvis se cerró mal (o una versión anterior se colgó), puede haber quedado un ffmpeg nuestro trabajando solo y comiendo procesador.
function limpiarHuerfanos(ruta) {
  if (process.platform !== 'win32' || !ruta) return;
  try {
    const guion = `Get-Process ffmpeg -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq '${ruta.replace(/'/g, "''")}' } | Stop-Process -Force`;
    spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-EncodedCommand', Buffer.from(guion, 'utf16le').toString('base64')], { windowsHide: true, stdio: 'ignore' }).on('error', () => {});
  } catch {}
}
function correr(ruta, args, { espera = 5 * 60 * 1000 } = {}) {
  return new Promise((ok, mal) => {
    const hijo = spawn(ruta, args, { windowsHide: true });
    hijosFfmpeg.add(hijo);
    hijo.on('close', () => hijosFfmpeg.delete(hijo));
    let err = '';
    hijo.stderr.on('data', (d) => { err += d; if (err.length > 200000) err = err.slice(-100000); });
    const reloj = setTimeout(() => { try { hijo.kill(); } catch {} mal(new Error('ffmpeg tardó demasiado.')); }, espera);
    hijo.on('error', (e) => { clearTimeout(reloj); mal(e); });
    hijo.on('close', (codigo) => {
      clearTimeout(reloj);
      if (codigo === 0) ok(err); else mal(Object.assign(new Error(`ffmpeg falló (código ${codigo}): ${err.split(/\r?\n/).filter(Boolean).slice(-3).join(' | ')}`), { salida: err }));
    });
    try { os.setPriority(hijo.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch {} // que no le robe fluidez al juego
  });
}
const duracionDe = (salida) => { const m = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(salida); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0; };

// ---------- Qué programa está al frente (para separar los clips por juego) ----------
const IGNORAR = /^(jarvis|electron|explorer|shellexperiencehost|searchhost|searchapp|startmenuexperiencehost|applicationframehost|textinputhost|lockapp|dwm|taskmgr|powershell|pwsh|cmd|conhost|windowsterminal|screensketch|snippingtool|obs64|nvidia share|nvcontainer|nvidia overlay|msiafterburner|rtss|discord)$/i;
const PRODUCTO_GENERICO = /microsoft|windows|electron|chromium|java|openjdk|runtime|launcher|^unity$|^unreal/i;
function lineaAMuestra(linea, t = Date.now()) {
  const [proceso = '', producto = '', ...titulo] = String(linea).replace(/\r/g, '').split('|');
  if (!proceso.trim()) return null;
  return { t, proceso: proceso.trim(), producto: producto.trim(), titulo: titulo.join('|').trim() };
}
function empezarAEspiar() {
  if (espiaPrimerPlano || process.platform !== 'win32') return;
  // Liviano: el nombre y el producto del programa se consultan una sola vez por proceso (es lo caro: abre el módulo principal);
  // en cada vuelta solo se pregunta qué ventana está al frente y su título (una llamada directa a Windows).
  const guion = `
Add-Type @"
using System; using System.Text; using System.Runtime.InteropServices;
public class JW {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
}
"@
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$cache = @{}
$sb = New-Object System.Text.StringBuilder 256
$vueltas = 0
while ($true) {
  try {
    $vueltas++
    if ($vueltas % 150 -eq 0) { $cache.Clear() }
    $h = [JW]::GetForegroundWindow(); $p = 0; [void][JW]::GetWindowThreadProcessId($h, [ref]$p)
    if (-not $cache.ContainsKey($p)) {
      $pr = Get-Process -Id $p -ErrorAction Stop; $prod = ''
      try { $prod = $pr.MainModule.FileVersionInfo.ProductName } catch {}
      $cache[$p] = "$($pr.ProcessName)|$prod"
    }
    [void]$sb.Clear(); [void][JW]::GetWindowText($h, $sb, 256)
    "$($cache[$p])|$($sb.ToString())"
  } catch { "|" }
  Start-Sleep -Seconds 2
}`;
  const codificado = Buffer.from(guion, 'utf16le').toString('base64');
  const hijo = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-EncodedCommand', codificado], { windowsHide: true });
  espiaPrimerPlano = hijo;
  let resto = '';
  hijo.stdout.setEncoding('utf8');
  hijo.stdout.on('data', (d) => {
    resto += d;
    const lineas = resto.split('\n'); resto = lineas.pop();
    for (const l of lineas) { const m = lineaAMuestra(l); if (m) { muestras.push(m); } }
    const corte = Date.now() - (cfg().segundos + 120) * 1000;
    while (muestras.length && muestras[0].t < corte) muestras.shift();
  });
  hijo.on('close', () => { if (espiaPrimerPlano === hijo) espiaPrimerPlano = null; });
  hijo.on('error', () => { espiaPrimerPlano = null; });
}
function dejarDeEspiar() {
  if (espiaPrimerPlano) { try { espiaPrimerPlano.kill(); } catch {} espiaPrimerPlano = null; }
}

const limpiarNombre = (n) => String(n || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 60);
const mayuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// El nombre de la carpeta: lo que el usuario puso en Ajustes para ese programa; si no, el "producto" del ejecutable
// (los juegos suelen traer su nombre ahí), si no, el título de la ventana (cuando es corto) o el nombre del proceso.
function nombreDeJuego(m, nombres = {}) {
  if (!m) return '';
  const propio = nombres[m.proceso.toLowerCase()] || nombres[m.proceso];
  if (propio) return limpiarNombre(propio);
  if (m.producto && !PRODUCTO_GENERICO.test(m.producto) && m.producto.length >= 3) return limpiarNombre(m.producto);
  if (m.titulo && m.titulo.length <= 40 && !/ - /.test(m.titulo)) return limpiarNombre(m.titulo);
  return limpiarNombre(mayuscula(m.proceso.replace(/[-_]?(win64|win32|shipping)/gi, '').replace(/[-_]+/g, ' ')));
}
// El programa que más estuvo al frente en el tramo [desde, hasta] (sin contar el escritorio, Jarvis, Discord…).
function elegirJuego(desde, hasta, lista = muestras, nombres = cfg().nombres) {
  const cuenta = new Map();
  for (const m of lista) {
    if (m.t < desde - 3000 || m.t > hasta + 3000 || IGNORAR.test(m.proceso)) continue;
    const e = cuenta.get(m.proceso) || { n: 0, m };
    e.n++; e.m = m;
    cuenta.set(m.proceso, e);
  }
  const mejor = [...cuenta.values()].sort((a, b) => b.n - a.n)[0];
  return mejor ? nombreDeJuego(mejor.m, nombres) : '';
}

// ---------- Encender y apagar ----------
// Lo que obliga a reiniciar la captura si cambia (resolución, cuadros, fuentes de audio, micrófono) y lo que se aplica en vivo (volúmenes).
let firmaEncendida = '';
let volumenesEncendidos = '';
const firmaDe = () => { const c = cfg(); return JSON.stringify([c.calidad, c.fps, c.sistema, c.microfono, kbpsAudio(), leerConfig().voz.microfono || '', c.pantalla]); };
const volumenesDe = () => { const c = cfg(); return JSON.stringify([c.volumenMic, c.volumenSistema]); };
function carpetaLimpia(dir) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
async function encender() {
  if (activa || encendiendo) return encendiendo;
  encendiendo = (async () => {
    try {
      carpetaLimpia(BUFFER); pedazos = []; muestras = []; ultimoError = '';
      await asegurarFfmpeg();
      await abrirVentana();
      empezarAEspiar();
      if (!permitidoAhora()) return; // se bloqueó la PC o cambió el modo mientras arrancaba
      activa = true;
      iniciarCaptura();
      vigilar();
      registrarAtajo();
    } catch (e) { ultimoError = e.message; activa = false; avisarUsuario(`Clips: ${e.message}`); }
    finally { encendiendo = null; }
  })();
  return encendiendo;
}
function iniciarCaptura() {
  firmaEncendida = firmaDe();
  volumenesEncendidos = volumenesDe();
  ultimaSenal = Date.now();
  ordenar('iniciar', { ...cfg(), dispositivoMic: leerConfig().voz.microfono || '' });
}

// ---------- Si la captura se corta, vuelve sola ----------
// Windows puede cortar la captura (cambio de monitor, suspensión, la placa de video que se reinicia) o la ventana oculta puede caerse. La
// ventana avisa cuando se corta; si no avisa pero dejan de llegar pedazos, lo nota el vigía. Lo ya grabado no se borra: sigue sirviendo.
const ESPERAS_REINICIO = [1000, 5000, 15000, 30000, 60000];
const SIN_PEDAZOS_MS = 30000;
let corte = ''; // por qué se cortó, o '' si está grabando
let intentos = 0;
let relojReinicio = null;
let relojVigia = null;
let ultimaSenal = 0; // cuándo llegó el último pedazo (o se encendió)
function capturaCortada(motivo) {
  if (!activa || relojReinicio) return;
  corte = motivo || 'motivo desconocido';
  // Se anota el primer corte y no cada reintento, para no llenar el registro.
  if (!intentos) anotar(`Se cortó la captura: ${corte}.`);
  const espera = ESPERAS_REINICIO[Math.min(intentos, ESPERAS_REINICIO.length - 1)];
  intentos++;
  if (intentos === 4) { anotar(`La captura sigue sin volver después de 3 intentos: ${corte}.`); avisarUsuario(`Clips: ${corte}. Sigo intentando.`, 'error'); }
  relojReinicio = setTimeout(reiniciarCaptura, espera);
}
async function reiniciarCaptura() {
  try {
    await abrirVentana();
    relojReinicio = null;
    if (activa) iniciarCaptura();
  } catch (e) { relojReinicio = null; capturaCortada(e.message); }
}
function olvidarCorte() { clearTimeout(relojReinicio); relojReinicio = null; corte = ''; intentos = 0; }
function vigilar() {
  clearInterval(relojVigia);
  relojVigia = setInterval(revisarCaptura, 10000);
  if (relojVigia.unref) relojVigia.unref();
}
function revisarCaptura(ahora = Date.now()) {
  if (!activa) return;
  podar();
  if (ahora - ultimaSenal < SIN_PEDAZOS_MS) return;
  if (grabacion && !grabacion.aparte) return; // reiniciar cortaría la grabación a mano, que sale de la misma captura
  capturaCortada(corte || 'dejó de entregar video');
}
function apagar() {
  if (!activa && !encendiendo) return;
  activa = false;
  olvidarCorte();
  clearInterval(relojVigia);
  ordenar('detener', {});
  dejarDeEspiar();
  if (registrar && atajoRegistrado) { registrar.quitar(atajoRegistrado); atajoRegistrado = ''; }
  pedazos = [];
  try { carpetaLimpia(BUFFER); } catch {}
}
// Se llama cuando cambia la configuración o el modo: enciende o apaga según corresponda.
function sincronizar() {
  const debe = permitidoAhora();
  if (debe && !activa) return encender();
  if (!debe && (activa || encendiendo)) apagar();
  if (debe && activa && cfg().atajo !== atajoRegistrado) registrarAtajo();
  if (debe && activa && !grabacion && !trabajando && firmaDe() !== firmaEncendida) { apagar(); return encender(); } // cambió la resolución, el audio o el micrófono: se reinicia (el buffer vuelve a empezar)
  if (debe && activa && volumenesDe() !== volumenesEncendidos) { volumenesEncendidos = volumenesDe(); ordenar('volumenes', { volumenMic: cfg().volumenMic, volumenSistema: cfg().volumenSistema }); } // los volúmenes se aplican en vivo
  return Promise.resolve();
}
let atajoRegistrado = '';
let registrar = null; // (atajo, fn) => bool   y   quitar(atajo)
function usarAtajos(f) { registrar = f; }
function registrarAtajo() {
  if (!registrar) return;
  const nuevo = cfg().atajo;
  if (atajoRegistrado) registrar.quitar(atajoRegistrado);
  atajoRegistrado = '';
  if (nuevo && registrar.poner(nuevo, () => guardarYAvisar().catch(() => {}))) atajoRegistrado = nuevo;
}

// ---------- Lo que llega de la ventana ----------
function recibirPedazo(meta, datos) {
  if (meta && !meta.vacio && datos && datos.byteLength) {
    const archivo = path.join(BUFFER, `p-${meta.inicio}.webm`);
    try {
      fs.mkdirSync(BUFFER, { recursive: true });
      fs.writeFileSync(archivo, Buffer.from(datos));
      pedazos.push({ archivo, inicio: meta.inicio, fin: meta.fin, audio: !!meta.audio });
      ultimaSenal = Date.now();
      if (intentos) anotar(`La captura volvió (intentos: ${intentos}).`);
      olvidarCorte();
    } catch (e) { ultimoError = e.message; }
  }
  podar();
  const esperando = esperaPedazo; esperaPedazo = [];
  for (const ok of esperando) ok();
}
// Se guardan los de los últimos N segundos (+ margen).
function podar() {
  const limite = Date.now() - (cfg().segundos + 20) * 1000;
  while (pedazos.length && pedazos[0].fin < limite) { try { fs.unlinkSync(pedazos[0].archivo); } catch {} pedazos.shift(); }
}
function cortarYEsperar() {
  return new Promise((ok) => {
    const reloj = setTimeout(ok, 5000);
    esperaPedazo.push(() => { clearTimeout(reloj); ok(); });
    ordenar('girar', {});
  });
}

// ---------- Armar un clip ----------
const BITRATE_SALIDA = { '480p': '2M', '720p': '4M', '1080p': '8M', '1440p': '12M' };
// Calidad del audio del clip: 96 / 128 / 192 kbps (en el video casi no se nota el peso; lo que pesa es la imagen).
const kbpsAudio = () => { const n = Number(cfg().audioKbps); return [96, 128, 192].includes(n) ? n : 128; };
function argumentosDeUnion(elegidos, desdeSeg, destino, codificador, largo, mudos = []) {
  const entradas = elegidos.flatMap((p) => ['-i', p.archivo]);
  const conAudio = elegidos.every((p) => p.audio);
  // Cada pedazo se deja de EXACTAMENTE lo que duró (según el reloj de Jarvis): los videos de pantalla casi quieta traen pocos cuadros y
  // marcas de tiempo raras, y sin esto la unión podía alargarse sin límite (un clip de 1,5 min llegó a pesar cientos de MB).
  const partes = elegidos.map((p, i) => {
    const d = Math.max(0.5, Math.min(15, (p.fin - p.inicio) / 1000)).toFixed(3);
    return `[${i}:v]setpts=PTS-STARTPTS,fps=${cfg().fps || 30},tpad=stop_mode=clone:stop_duration=${d},trim=duration=${d},setpts=PTS-STARTPTS[v${i}];`
      + (conAudio ? `[${i}:a]aresample=48000,apad,atrim=duration=${d},asetpts=PTS-STARTPTS[a${i}];` : '');
  }).join('');
  const uniones = elegidos.map((_, i) => `[v${i}]${conAudio ? `[a${i}]` : ''}`).join('');
  // Lo que se habló con Jarvis (tu pedido y su respuesta) se silencia: volumen 0 en esos tramos (tiempos de la línea ya unida).
  const silencios = mudos.length ? `volume=0:enable='${mudos.map(([a, b]) => `between(t,${a.toFixed(2)},${b.toFixed(2)})`).join('+')}',` : '';
  const filtro = `${partes}${uniones}concat=n=${elegidos.length}:v=1:a=${conAudio ? 1 : 0}[v]${conAudio ? `[ac];[ac]${silencios}alimiter=limit=0.89:attack=4:release=60:level=disabled[a]` : ''}`;
  const calidad = codificador === 'h264_nvenc'
    ? ['-c:v', 'h264_nvenc', '-preset', 'p4', '-rc', 'vbr', '-cq', '24', '-b:v', BITRATE_SALIDA[cfg().calidad] || '4M']
    : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-threads', '4'];
  return ['-y', '-hide_banner', ...entradas, '-filter_complex', filtro, '-map', '[v]', ...(conAudio ? ['-map', '[a]', '-c:a', 'aac', '-b:a', `${kbpsAudio()}k`] : []),
    ...(desdeSeg > 0.3 ? ['-ss', desdeSeg.toFixed(2)] : []), ...(largo ? ['-t', (largo + 0.5).toFixed(2)] : []),
    ...calidad, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', destino];
}
// Se escribe en un archivo ".parte" y recién al terminar bien pasa a tener su nombre: así nunca queda en la carpeta un video a medias que no se puede abrir.
async function codificar(ruta, argsPara, destino, segundos = 90) {
  const parte = destino.replace(/\.mp4$/i, '') + '.parte.mp4';
  // Primero la placa de video (NVENC); si no hay o falla, el procesador. Con tiempo límite: nada de quedarse trabajando 15 minutos.
  for (const codificador of (process.env.JARVIS_SIN_NVENC ? ['libx264'] : ['h264_nvenc', 'libx264'])) {
    const espera = (codificador === 'h264_nvenc' ? 60 + segundos * 1.5 : 90 + segundos * 3) * 1000;
    try {
      await correr(ruta, argsPara(codificador, parte), { espera });
      const tam = fs.existsSync(parte) ? fs.statSync(parte).size : 0;
      if (tam < 1000) throw new Error('El video quedó vacío.');
      fs.renameSync(parte, destino);
      return;
    } catch (e) {
      try { fs.unlinkSync(parte); } catch {}
      if (codificador === 'libx264') throw e;
    }
  }
}

const dos = (n) => String(n).padStart(2, '0');
function nombreDeArchivo(juego, fecha = new Date()) {
  const marca = `${fecha.getFullYear()}.${dos(fecha.getMonth() + 1)}.${dos(fecha.getDate())} - ${dos(fecha.getHours())}.${dos(fecha.getMinutes())}.${dos(fecha.getSeconds())}`;
  return `${juego || 'Clip'} ${marca}.mp4`;
}
function destinoDe(juego, fecha) {
  const c = cfg();
  const carpetaJuego = c.porJuego ? path.join(c.carpeta, juego || c.sinJuego || 'Varios') : c.carpeta;
  fs.mkdirSync(carpetaJuego, { recursive: true });
  return path.join(carpetaJuego, nombreDeArchivo(juego, fecha));
}

// ---------- Que Jarvis no salga en los clips ----------
// Su voz y la tuya hablándole se silencian en el clip: el cerebro avisa cuándo habló el usuario (silenciarJarvis) y cuándo habla Jarvis
// (jarvisHabla). Después se pasan a tiempos del clip ya unido (mudosEnLinea) y ffmpeg les baja el volumen a cero.
let intervalosJarvis = []; // [{ desde, hasta }] en ms
let jarvisDesde = 0;
function silenciarJarvis(desde, hasta) {
  if (!(Number(hasta) > Number(desde))) return;
  intervalosJarvis.push({ desde: Number(desde), hasta: Number(hasta) });
  const corte = Date.now() - 30 * 60 * 1000;
  intervalosJarvis = intervalosJarvis.filter((x) => x.hasta > corte).slice(-300);
}
function jarvisHabla(habla) {
  if (habla && !jarvisDesde) jarvisDesde = Date.now();
  else if (!habla && jarvisDesde) { silenciarJarvis(jarvisDesde, Date.now() + 500); jarvisDesde = 0; }
}
// Los tramos mudos, en segundos desde el principio del clip armado con "elegidos" (cada pedazo cuenta lo que duró, como en la unión).
function mudosEnLinea(elegidos, intervalos, ahora = Date.now(), margen = 0.15) {
  const todos = [...intervalos, ...(jarvisDesde ? [{ desde: jarvisDesde, hasta: ahora }] : [])];
  const salida = [];
  let base = 0;
  for (const p of elegidos) {
    const d = Math.max(0.5, Math.min(15, (p.fin - p.inicio) / 1000));
    for (const iv of todos) {
      const a = Math.max(iv.desde, p.inicio); const b = Math.min(iv.hasta, p.fin);
      if (b > a) salida.push([Math.max(0, base + (a - p.inicio) / 1000 - margen), Math.min(base + d, base + (b - p.inicio) / 1000 + margen)]);
    }
    base += d;
  }
  salida.sort((x, y) => x[0] - y[0]);
  const unidos = [];
  for (const t of salida) { const u = unidos[unidos.length - 1]; if (u && t[0] <= u[1]) u[1] = Math.max(u[1], t[1]); else unidos.push([...t]); }
  return unidos;
}
const sinJarvis = () => cfg().sinJarvis !== false;

// El clip que se pide por voz no tiene que terminar con el propio pedido ("grabá los últimos 30 segundos"): el cerebro avisa desde cuándo
// empezó a hablar el usuario (estimado) y el clip termina unos segundos antes (Ajustes → Clips → "Cortar antes de mi pedido").
// En una misma conversación vale la PRIMERA frase: si Jarvis pregunta "¿lo hago?" y contestás "sí", el clip igual termina cuando
// empezaste el pedido (antes terminaba antes del "sí" y metía el pedido entero en el clip).
let pedidoDeVoz = null; // { desde, marcado }
function marcarPedidoDeVoz(desde, { primeraDeLaCharla = false } = {}) {
  const d = Number(desde);
  if (!(d > 0)) { pedidoDeVoz = null; return; }
  if (!primeraDeLaCharla && pedidoDeVoz && Date.now() - pedidoDeVoz.marcado < 60 * 1000 && pedidoDeVoz.desde < d) return; // ya hay una marca anterior de esta charla
  pedidoDeVoz = { desde: d, marcado: Date.now() };
}
function olvidarPedido() { pedidoDeVoz = null; }
// Hasta cuándo (ms) tiene que llegar el clip de este pedido, o 0 si no hay que recortar nada. La marca se usa una sola vez.
function finDelPedido() {
  const m = pedidoDeVoz;
  pedidoDeVoz = null;
  const margen = Math.max(0, Number(cfg().recorteDeVoz) || 0);
  if (!m || Date.now() - m.marcado > 90 * 1000) return 0; // 0 = sin pedido de voz: hasta ahora
  return m.desde - margen * 1000 - 200; // 0,2 s de más: que no llegue a oírse el "che"
}

// Qué pedazos del buffer forman un clip de "pedido" segundos que termina en "hasta" (ms; sin eso, ahora). Si recortar el final deja casi
// nada (el buffer recién arrancó), se arma como siempre. Devuelve { elegidos, total, desde, largo } (segundos) o null si no hay nada.
function elegirPedazos(lista, pedido, hasta, ahora = Date.now()) {
  let tope = Number(hasta) > 0 && Number(hasta) < ahora ? Number(hasta) : ahora;
  const juntar = (t) => lista.filter((p) => p.fin > t - pedido * 1000 && p.inicio < t);
  let elegidos = juntar(tope);
  const queda = (t, e) => (e.length ? (Math.min(t, e[e.length - 1].fin) - Math.max(t - pedido * 1000, e[0].inicio)) / 1000 : 0);
  if (tope !== ahora && queda(tope, elegidos) < 1) { tope = ahora; elegidos = juntar(tope); }
  if (!elegidos.length) return null;
  const total = elegidos.reduce((s, p) => s + (p.fin - p.inicio), 0) / 1000;
  const sobra = Math.max(0, (elegidos[elegidos.length - 1].fin - tope) / 1000); // lo que queda después del tope en el último pedazo
  const desde = Math.max(0, total - sobra - pedido);
  return { elegidos, total, desde, largo: Math.min(pedido, total - sobra - desde) };
}

async function guardar({ segundos, etiqueta, hasta } = {}) {
  if (!activa) throw new Error(permitidoAhora() ? 'Los clips todavía están arrancando: probá en unos segundos.' : 'Los clips no están activos en este modo. Se prenden en Ajustes → Clips y en Ajustes → Modos.');
  if (trabajando) throw new Error('Ya estoy armando un clip.');
  trabajando = true;
  try {
    const pedido = Math.max(5, Math.min(600, Number(segundos) || cfg().segundos));
    await cortarYEsperar();
    const ahora = Date.now();
    const sel = elegirPedazos(pedazos, pedido, hasta, ahora);
    if (!sel) throw new Error(corte ? 'Se cortó la captura de pantalla y la estoy reiniciando: probá en unos segundos.' : 'Todavía no hay nada grabado: el buffer recién arrancó.');
    const { elegidos, total, desde, largo } = sel;
    const inicio = elegidos[0].inicio;
    const fin = elegidos[elegidos.length - 1].fin;
    const juego = elegirJuego(inicio, fin);
    const fecha = new Date(fin);
    let destino = destinoDe(juego, fecha);
    if (etiqueta) destino = destino.replace(/(\.[^.\\/]+)$/, ` - ${nombreSeguro(etiqueta)}$1`); // "… - Kill.mp4"
    const ruta = await asegurarFfmpeg();
    const mudos = sinJarvis() ? mudosEnLinea(elegidos, intervalosJarvis) : [];
    await codificar(ruta, (cod, salida) => argumentosDeUnion(elegidos, desde, salida, cod, largo, mudos), destino, largo);
    ultimoClip = { archivo: destino, juego: juego || cfg().sinJuego, segundos: Math.round(largo) };
    return ultimoClip;
  } finally { trabajando = false; }
}

// ---------- Capturas de pantalla ----------
// Se guardan en las mismas carpetas que los clips (la del juego que está al frente), como PNG con el tamaño real de la pantalla.
// El notch no sale (está protegido de capturas), así que la imagen es lo que se ve sin Jarvis.
let ultimaCaptura = null; // { archivo, juego }
async function capturar({ monitor = null, ventana = '' } = {}) {
  const contexto = require('./contexto');
  let juego = '';
  try {
    const v = await contexto.ventanaActiva({ espera: 4000 });
    if (v && v.proceso && !IGNORAR.test(v.proceso)) juego = nombreDeJuego({ proceso: v.proceso, producto: v.producto, titulo: v.titulo }, cfg().nombres);
  } catch {}
  if (!juego) juego = elegirJuego(Date.now() - 20000, Date.now());
  // Sin decir de qué: la pantalla principal (o la del mouse, si así lo elegiste en Ajustes → Clips).
  if (!monitor && !ventana && cfg().capturaDe !== 'mouse') monitor = 1;
  const { png } = await contexto.capturarPantalla({ nativa: true, monitor, ventana });
  const fecha = new Date();
  const destino = destinoDe(juego, fecha).replace(/\.mp4$/i, '.png');
  fs.writeFileSync(destino, png);
  ultimaCaptura = { archivo: destino, juego: juego || cfg().sinJuego };
  return ultimaCaptura;
}
async function capturarYAvisar(opciones = {}) {
  try {
    const c = await capturar(opciones);
    avisarUsuario(`Captura guardada${c.juego ? ` en ${c.juego}` : ''}`, 'ok');
    return c;
  } catch (e) { avisarUsuario(e.message, 'error'); throw e; }
}
// Para mandarla por WhatsApp: el PNG si es razonable; si pesa mucho (pantallas grandes), una copia en JPEG.
function capturaParaEnviar(archivo) {
  const datos = fs.readFileSync(archivo);
  if (datos.length <= 6 * 1024 * 1024) return datos;
  const { nativeImage } = require('electron');
  return nativeImage.createFromBuffer(datos).toJPEG(90);
}
const ultimaDeCaptura = () => ultimaCaptura;

const mmss = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${dos(Math.round(s % 60))}` : `${Math.round(s)} s`);
async function guardarYAvisar(opciones) {
  try {
    const c = await guardar(opciones);
    avisarUsuario(`Clip guardado (${mmss(c.segundos)})${c.juego ? ` en ${c.juego}` : ''}`, 'ok');
    return c;
  } catch (e) { avisarUsuario(e.message, 'error'); throw e; }
}

// ---------- Mandarlo por WhatsApp (<= 15 MB: si pesa más, se arma una copia más liviana) ----------
async function prepararParaEnviar(archivo) {
  const tamano = fs.statSync(archivo).size;
  if (tamano <= LIMITE_WHATSAPP) return { archivo, temporal: false };
  const ruta = await asegurarFfmpeg();
  const info = await correr(ruta, ['-hide_banner', '-i', archivo]).catch((e) => e.salida || '');
  const segundos = Math.max(1, duracionDe(info) || 60);
  const kbps = Math.max(250, Math.floor((14.2 * 8 * 1024) / segundos - 96)); // lo que entra en ~14 MB, menos el audio
  fs.mkdirSync(TEMPORAL, { recursive: true });
  const copia = path.join(TEMPORAL, `envio-${Date.now()}.mp4`);
  await codificar(ruta, (cod, salida) => ['-y', '-hide_banner', '-i', archivo, '-vf', "scale='min(1280,iw)':-2",
    ...(cod === 'h264_nvenc' ? ['-c:v', 'h264_nvenc', '-preset', 'p4', '-b:v', `${kbps}k`, '-maxrate', `${Math.floor(kbps * 1.2)}k`, '-bufsize', `${kbps * 2}k`] : ['-c:v', 'libx264', '-preset', 'veryfast', '-b:v', `${kbps}k`, '-maxrate', `${Math.floor(kbps * 1.2)}k`, '-bufsize', `${kbps * 2}k`, '-threads', '4']),
    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', salida], copia, segundos);
  return { archivo: copia, temporal: true };
}

// ---------- Grabación completa a pedido ----------
function recibirTrozo(meta, datos) {
  if (!grabacion || !datos) return;
  grabacion.audio = !!meta.audio;
  grabacion.escritura.write(Buffer.from(datos));
}
// modo: 'pantalla' | 'ventana' | 'recuadro'. Sin modo (por voz, "empezá a grabar") graba la pantalla de los clips tal cual.
// Con modo, se pide elegir qué grabar (pantalla si hay varias, ventana o recuadro) y la grabación se hace aparte, a tamaño real.
async function empezarGrabacion(modo) {
  if (!activa) throw new Error('Los clips no están activos en este modo.');
  if (!modo && corte) throw new Error('Se cortó la captura de pantalla y la estoy reiniciando: probá en unos segundos.');
  if (grabacion) throw new Error('Ya estoy grabando.');
  const elegido = modo ? await elegirFuente(modo) : { clips: true };
  if (!elegido) return 'Listo, no grabo nada.';
  if (grabacion) throw new Error('Ya estoy grabando.');
  fs.mkdirSync(TEMPORAL, { recursive: true });
  const archivo = path.join(TEMPORAL, `grabacion-${Date.now()}.webm`);
  grabacion = { archivo, inicio: Date.now(), pausado: false, audio: true, escritura: fs.createWriteStream(archivo), aparte: !elegido.clips, recorte: elegido.recorte || null, nombre: elegido.nombre || '' };
  ordenar('grabar', elegido.clips ? {} : { aparte: true, fuenteId: elegido.fuenteId });
  alCambiarGrabacion();
  return elegido.nombre ? `Grabando ${elegido.nombre}.` : 'Grabando.';
}
// Si la captura propia no arrancó (o la ventana se cerró antes de empezar), se descarta lo que se había preparado.
function cancelarGrabacion() {
  const g = grabacion;
  if (!g) return;
  grabacion = null;
  alCambiarGrabacion();
  try { g.escritura.end(); } catch {}
  setTimeout(() => { try { fs.unlinkSync(g.archivo); } catch {} }, 500);
}
// Filtro de ffmpeg para quedarse con el recuadro (fracciones de la pantalla, así no importa la resolución real de la captura).
function filtroDeRecorte(r) {
  if (!r) return null;
  const par = (x) => `trunc(${x}/2)*2`;
  const f = (n) => Number(n).toFixed(5);
  return `crop=${par(`iw*${f(r.w)}`)}:${par(`ih*${f(r.h)}`)}:${par(`iw*${f(r.x)}`)}:${par(`ih*${f(r.y)}`)}`;
}
function pausarGrabacion(pausar) {
  if (!grabacion) throw new Error('No estoy grabando.');
  grabacion.pausado = pausar;
  ordenar(pausar ? 'pausar' : 'seguir', {});
  alCambiarGrabacion();
  return pausar ? 'Grabación en pausa.' : 'Sigo grabando.';
}
async function terminarGrabacion() {
  const g = grabacion;
  if (!g) throw new Error('No estoy grabando.');
  const cerro = new Promise((ok) => { g.alCerrar = ok; setTimeout(ok, 6000); });
  ordenar('parar', {});
  await cerro;
  grabacion = null;
  alCambiarGrabacion();
  await new Promise((ok) => g.escritura.end(ok));
  const juego = elegirJuego(g.inicio, Date.now());
  const destino = destinoDe(juego, new Date());
  const ruta = await asegurarFfmpeg();
  const recorte = filtroDeRecorte(g.recorte);
  await codificar(ruta, (cod, salida) => ['-y', '-hide_banner', '-i', g.archivo, ...(recorte ? ['-vf', recorte] : []), ...(cod === 'h264_nvenc' ? ['-c:v', 'h264_nvenc', '-preset', 'p4', '-cq', '24', '-b:v', BITRATE_SALIDA[cfg().calidad] || '4M'] : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-threads', '4']), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', `${kbpsAudio()}k`, '-movflags', '+faststart', salida], destino, (Date.now() - g.inicio) / 1000);
  try { fs.unlinkSync(g.archivo); } catch {}
  ultimoClip = { archivo: destino, juego: juego || cfg().sinJuego, segundos: Math.round((Date.now() - g.inicio) / 1000) };
  return ultimoClip;
}
function finDeTrozos() { if (grabacion && grabacion.alCerrar) grabacion.alCerrar(); }

// ---------- Los clips ya guardados (para verlos y mandarlos desde Ajustes) ----------
const esVideo = (n) => /\.(mp4|webm|mkv|mov|m4v|avi)$/i.test(n) && !/\.parte\./i.test(n);
const esAudio = (n) => /\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(n) && !/\.parte\./i.test(n);
const esMedio = (n) => esVideo(n) || esAudio(n);
// Solo se toca lo que está dentro de la carpeta de clips o la de Descargas (que se puede poner en otro lado), más lo que la
// persona eligió a mano con "Abrir otro archivo". Nada de otras rutas.
const elegidosAMano = new Set();
const carpetaDescargas = () => require('./descargas').carpetaBase();
function enCarpeta(archivo) { // cualquier archivo (MP3, GIF)
  const real = path.resolve(String(archivo || ''));
  return elegidosAMano.has(real) || [cfg().carpeta, carpetaDescargas()].some((c) => real.startsWith(path.resolve(c) + path.sep));
}
function dentroDeCarpeta(archivo) { return enCarpeta(archivo) && esMedio(path.basename(String(archivo))); }
function abrirDeAfuera(archivo) {
  const real = path.resolve(String(archivo || ''));
  if (!esMedio(path.basename(real))) throw new Error('Ese tipo de archivo no se puede recortar acá.');
  elegidosAMano.add(real);
  return { archivo: real, nombre: path.basename(real), favorito: favoritos().has(real) };
}
// Lo que sale de un archivo elegido a mano (un recorte, otro nombre) queda al lado y también se puede tocar.
function heredarPermiso(origen, nuevo) { if (elegidosAMano.has(path.resolve(origen))) elegidosAMano.add(path.resolve(nuevo)); return nuevo; }
// Sin opciones: los videos de la carpeta de clips. Con todo: también las canciones y audios, y la carpeta de Descargas si está en otro lado.
function listar(limite = 30, { todo = false } = {}) {
  const raiz = cfg().carpeta;
  const salida = [];
  const vistos = new Set();
  const descargas = path.resolve(carpetaDescargas());
  const mirar = (dir, nivel, base = raiz, prefijo = '') => {
    const enDescargas = `${path.resolve(dir)}${path.sep}`.startsWith(descargas + path.sep);
    let entradas = [];
    try { entradas = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entradas) {
      const ruta = path.join(dir, e.name);
      if (e.isDirectory()) { if (nivel < 2 && !e.name.startsWith('.jarvis-')) mirar(ruta, nivel + 1, base, prefijo); continue; }
      if (!e.isFile() || !(todo ? esMedio(e.name) : esVideo(e.name)) || vistos.has(path.resolve(ruta))) continue;
      if (enDescargas && /\.(f\d+|temp)\.\w+$/i.test(e.name)) continue; // lo que yt-dlp todavía está armando
      try {
        const st = fs.statSync(ruta);
        const juego = path.join(prefijo, path.relative(base, dir));
        vistos.add(path.resolve(ruta));
        salida.push({ archivo: ruta, nombre: e.name, juego: juego === '.' ? '' : juego, bytes: st.size, fecha: st.mtimeMs, ...(esAudio(e.name) ? { audio: true } : {}), ...(prefijo ? { afuera: true } : {}) });
      } catch {}
    }
  };
  mirar(raiz, 0);
  if (todo && !`${descargas}${path.sep}`.startsWith(path.resolve(raiz) + path.sep)) mirar(descargas, 0, descargas, 'Descargas');
  const fav = favoritos();
  for (const x of salida) x.favorito = fav.has(path.resolve(x.archivo));
  if (todo && !listar.rescatado) { listar.rescatado = true; const dirs = new Set(salida.map((x) => path.dirname(x.archivo))); dirs.add(raiz); for (const d of dirs) rescatarApartados(d); }
  return salida.sort((a, b) => b.fecha - a.fecha).slice(0, limite);
}
// ---------- Papelera con "Deshacer" ----------
// Al borrar, el clip se aparta un momento (se le agrega ".borrando": la lista ya no lo ve) y recién pasado el plazo
// vuelve a su nombre y se manda a la Papelera de Windows (así Windows recuerda de dónde era y se puede restaurar desde ahí).
const PLAZO_DESHACER = 10000;
const apartados = new Map(); // id -> { archivo, apartado, reloj }
const SUFIJO_BORRANDO = '.borrando';
async function aLaPapelera(archivo, mandar, plazo = PLAZO_DESHACER) {
  if (!dentroDeCarpeta(archivo)) throw new Error('Ese archivo no está en la carpeta de clips.');
  soltarLecturas(archivo);
  const apartado = archivo + SUFIJO_BORRANDO;
  await conReintentos(() => fs.renameSync(archivo, apartado));
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const reloj = setTimeout(() => { terminarBorrado(id, mandar).catch(() => {}); }, plazo);
  if (reloj.unref) reloj.unref();
  apartados.set(id, { archivo, apartado, reloj });
  return { id, plazo };
}
async function terminarBorrado(id, mandar) {
  const a = apartados.get(id);
  if (!a) return false;
  apartados.delete(id);
  clearTimeout(a.reloj);
  await conReintentos(() => fs.renameSync(a.apartado, a.archivo));
  await mandar(a.archivo);
  return true;
}
async function deshacerBorrado(id) {
  const a = apartados.get(id);
  if (!a) throw new Error('Ya pasó el tiempo para deshacer: el clip está en la Papelera de Windows.');
  apartados.delete(id);
  clearTimeout(a.reloj);
  await conReintentos(() => fs.renameSync(a.apartado, a.archivo));
  return `Listo, recuperé "${path.basename(a.archivo)}".`;
}
// Si Jarvis se cerró dentro del plazo, al abrir se termina lo que se había pedido (a la Papelera de Windows).
const enCarpetaDeClips = (ruta) => path.resolve(ruta).startsWith(path.resolve(cfg().carpeta) + path.sep) || path.resolve(ruta) === path.resolve(cfg().carpeta);
async function finalizarBorrados(mandar) {
  const hechos = [];
  const mirar = (dir, nivel) => {
    let entradas = [];
    try { entradas = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entradas) {
      const ruta = path.join(dir, e.name);
      if (e.isDirectory()) { if (nivel < 2) mirar(ruta, nivel + 1); continue; }
      if (e.isFile() && e.name.endsWith(SUFIJO_BORRANDO) && esMedio(e.name.slice(0, -SUFIJO_BORRANDO.length))) hechos.push(ruta);
    }
  };
  mirar(cfg().carpeta, 0);
  if (!enCarpetaDeClips(carpetaDescargas())) mirar(carpetaDescargas(), 0);
  for (const apartado of hechos) {
    const original = apartado.slice(0, -SUFIJO_BORRANDO.length);
    try { fs.renameSync(apartado, original); await mandar(original); } catch {}
  }
  return hechos.length;
}

// Un cuadro del video, chiquito, para reconocerlo en la lista (se guarda para no volver a sacarlo).
const MINIATURAS = path.join(DATOS, 'clips-miniaturas');
let colaMiniaturas = Promise.resolve();
function miniatura(archivo) {
  if (!dentroDeCarpeta(archivo) || esAudio(archivo)) return Promise.resolve('');
  const tarea = colaMiniaturas.then(async () => {
    let st;
    try { st = fs.statSync(archivo); } catch { return ''; }
    const clave = require('crypto').createHash('sha1').update(`${archivo}|${st.size}|${Math.round(st.mtimeMs)}`).digest('hex').slice(0, 16);
    const jpg = path.join(MINIATURAS, `${clave}.jpg`);
    if (!fs.existsSync(jpg)) {
      const ruta = rutaFfmpeg();
      if (!ruta) return '';
      fs.mkdirSync(MINIATURAS, { recursive: true });
      try { await correr(ruta, ['-y', '-hide_banner', '-ss', '1', '-i', archivo, '-frames:v', '1', '-vf', 'scale=320:-2', '-q:v', '5', jpg], { espera: 30000 }); } catch { return ''; }
    }
    try { return `data:image/jpeg;base64,${fs.readFileSync(jpg).toString('base64')}`; } catch { return ''; }
  });
  colaMiniaturas = tarea.catch(() => {});
  return tarea;
}
// Un cuadro de cualquier video (o una imagen que el visor no abre, como .webp) achicado a JPG: para las miniaturas del celular.
async function cuadroDe(archivo, jpg, { video = true } = {}) {
  const ruta = await asegurarFfmpeg().catch(() => rutaFfmpeg());
  if (!ruta) throw new Error('Falta ffmpeg.');
  fs.mkdirSync(path.dirname(jpg), { recursive: true });
  const filtro = 'scale=320:320:force_original_aspect_ratio=decrease';
  try { await correr(ruta, ['-y', '-hide_banner', ...(video ? ['-ss', '1'] : []), '-i', archivo, '-frames:v', '1', '-vf', filtro, '-q:v', '6', jpg], { espera: 30000 }); }
  catch (e) { if (!video) throw e; await correr(ruta, ['-y', '-hide_banner', '-i', archivo, '-frames:v', '1', '-vf', filtro, '-q:v', '6', jpg], { espera: 30000 }); } // videos de menos de 1 s
}
// La forma de onda de una canción (PNG transparente), para la línea de tiempo del editor.
async function onda(archivo) {
  if (!dentroDeCarpeta(archivo)) throw new Error('Ese archivo no está en la carpeta de clips.');
  const st = fs.statSync(archivo);
  const clave = require('crypto').createHash('sha1').update(`onda|${archivo}|${st.size}|${Math.round(st.mtimeMs)}`).digest('hex').slice(0, 16);
  const png = path.join(MINIATURAS, `${clave}.png`);
  if (!fs.existsSync(png)) {
    fs.mkdirSync(MINIATURAS, { recursive: true });
    await correr(await asegurarFfmpeg(), ['-y', '-hide_banner', '-i', archivo, '-filter_complex', '[0:a:0]aformat=channel_layouts=mono,showwavespic=s=1600x108:colors=0x8ab4f8:scale=sqrt[o]', '-map', '[o]', '-frames:v', '1', png]);
  }
  return `data:image/png;base64,${fs.readFileSync(png).toString('base64')}`;
}
// Manda un clip ya guardado por WhatsApp (si pesa más de ~15 MB, antes arma una copia más liviana). Las canciones van tal cual, como audio.
async function enviarGuardado(archivo, contacto, enviarVideo, enviarArchivo) {
  if (!dentroDeCarpeta(archivo)) throw new Error('Ese archivo no está en la carpeta de clips.');
  if (!contacto) throw new Error('Decime a quién se lo mando.');
  if (esAudio(archivo)) return enviarArchivo(contacto, archivo, path.basename(archivo));
  const p = await prepararParaEnviar(archivo);
  try { return await enviarVideo(contacto, fs.readFileSync(p.archivo)); } finally { if (p.temporal) { try { fs.unlinkSync(p.archivo); } catch {} } }
}

// ---------- Editar un clip guardado: renombrar y recortar ----------
const NOMBRE_INVALIDO = /[<>:"/\\|?*\x00-\x1f]/g;
const RESERVADOS = /^(con|prn|aux|nul|com\d|lpt\d)$/i;
function nombreSeguro(texto) { return String(texto || '').replace(NOMBRE_INVALIDO, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 120); }
// Renombra un clip (el nombre se escribe sin la extensión; no pisa a otro y solo toca archivos de la carpeta de clips).
function renombrar(archivo, nuevo) {
  if (!dentroDeCarpeta(archivo)) throw new Error('Ese archivo no está en la carpeta de clips.');
  const ext = path.extname(archivo);
  const base = nombreSeguro(String(nuevo || '').replace(new RegExp(`${ext.replace('.', '\\.')}$`, 'i'), '')).replace(/\.parte$/i, '');
  if (!base) throw new Error('Escribí un nombre para el clip.');
  if (RESERVADOS.test(base)) throw new Error(`"${base}" es un nombre que Windows no permite.`);
  const destino = path.join(path.dirname(archivo), base + ext);
  if (destino === archivo) return archivo;
  if (fs.existsSync(destino) && destino.toLowerCase() !== archivo.toLowerCase()) throw new Error(`Ya hay un clip que se llama "${base}".`);
  soltarLecturas(archivo);
  try { fs.renameSync(archivo, destino); } catch (e) {
    if (/^(EBUSY|EPERM|EACCES)$/.test(e.code || '')) throw new Error('No pude renombrarlo: el clip está abierto en otro programa.');
    throw e;
  }
  if (ultimoClip && ultimoClip.archivo === archivo) ultimoClip.archivo = destino;
  moverFavorito(archivo, destino);
  return heredarPermiso(archivo, destino);
}
function nombreLibre(dir, base, sufijo, ext = '.mp4') {
  for (let n = 1; n < 100; n++) {
    const c = path.join(dir, `${base} (${sufijo}${n > 1 ? ` ${n}` : ''})${ext}`);
    if (!fs.existsSync(c)) return c;
  }
  return path.join(dir, `${base} (${sufijo} ${Date.now()})${ext}`);
}
function tramo(desde, hasta) {
  const d = Number(desde); const h = Number(hasta);
  if (!Number.isFinite(d) || !Number.isFinite(h) || d < 0 || h - d < 0.5) throw new Error('Elegí un trozo de al menos medio segundo.');
  return { desde: d, largo: h - d };
}
// Corta con precisión (se vuelve a codificar el trozo; NVENC y, si no hay, el procesador).
function argumentosDeRecorte(origen, desde, largo, cod, salida) {
  const video = cod === 'h264_nvenc'
    ? ['-c:v', 'h264_nvenc', '-preset', 'p4', '-rc', 'vbr', '-cq', '24', '-b:v', BITRATE_SALIDA[cfg().calidad] || '4M']
    : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-threads', '4'];
  return ['-y', '-hide_banner', '-ss', desde.toFixed(3), '-i', origen, '-t', largo.toFixed(3), ...video, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', `${kbpsAudio()}k`, '-movflags', '+faststart', salida];
}
// Edición completa: además de inicio y fin, pedazos del medio que se sacan, formato (vertical 9:16 o cuadrado, con
// el encuadre de izquierda a derecha) y velocidad. ed = { quitar: [[a, b]], formato: 'original'|'vertical'|'cuadrado', encuadre: 0..1, velocidad }
function partesQueQuedan(desde, hasta, quitar = []) {
  let partes = [[desde, hasta]];
  for (const [a0, b0] of (quitar || [])) {
    const a = Number(a0); const b = Number(b0);
    if (!(b > a)) continue;
    partes = partes.flatMap(([x, y]) => (b <= x || a >= y ? [[x, y]] : [[x, a], [b, y]].filter(([p, q]) => q - p >= 0.2)));
  }
  return partes;
}
const VELOCIDADES = [0.5, 0.75, 1, 1.25, 1.5, 2];
function edicionSimple(ed = {}) { return !(ed.quitar && ed.quitar.length) && (!ed.formato || ed.formato === 'original') && !recorteValido(ed.recorte) && (!ed.velocidad || Number(ed.velocidad) === 1); }
// El encuadre elegido a mano (fracciones del cuadro: x, y, w, h). Si es inválido, se ignora.
function recorteValido(r) {
  if (!r || typeof r !== 'object') return null;
  const n = (v) => Number(v);
  const x = Math.max(0, Math.min(0.95, n(r.x))); const y = Math.max(0, Math.min(0.95, n(r.y)));
  const w = Math.min(1 - x, n(r.w)); const h = Math.min(1 - y, n(r.h));
  if (![x, y, w, h].every(Number.isFinite) || w < 0.04 || h < 0.04) return null;
  if (x === 0 && y === 0 && w >= 0.999 && h >= 0.999) return null;
  return { x, y, w, h };
}
// Formato: el recuadro elegido a mano, o (de antes) vertical/cuadrado con el encuadre de izquierda a derecha.
function filtrosDeFormato(ed) {
  const r = recorteValido(ed.recorte);
  if (r) return [filtroDeRecorte(r)];
  const enc = Math.max(0, Math.min(1, Number.isFinite(Number(ed.encuadre)) ? Number(ed.encuadre) : 0.5));
  if (ed.formato === 'vertical') return [`crop=trunc(ih*9/16/2)*2:ih:(iw-trunc(ih*9/16/2)*2)*${enc.toFixed(3)}:0`];
  if (ed.formato === 'cuadrado') return [`crop=trunc(ih/2)*2:ih:(iw-trunc(ih/2)*2)*${enc.toFixed(3)}:0`];
  return [];
}
function largoEditado(desde, hasta, ed = {}) {
  const v = VELOCIDADES.includes(Number(ed.velocidad)) ? Number(ed.velocidad) : 1;
  return partesQueQuedan(desde, hasta, ed.quitar).reduce((t, [a, b]) => t + (b - a), 0) / v;
}
function argumentosDeEdicion(origen, desde, hasta, ed, conAudio, cod, salida) {
  const partes = partesQueQuedan(desde, hasta, ed.quitar);
  if (!partes.length) throw new Error('Sacaste todo el video: dejá algún pedazo.');
  const base = Math.max(0, partes[0][0] - 2); // se salta rápido hasta cerca del primer pedazo
  const v = VELOCIDADES.includes(Number(ed.velocidad)) ? Number(ed.velocidad) : 1;
  const f = [];
  partes.forEach(([a, b], i) => {
    f.push(`[0:v]trim=start=${(a - base).toFixed(3)}:end=${(b - base).toFixed(3)},setpts=PTS-STARTPTS[v${i}]`);
    if (conAudio) f.push(`[0:a]atrim=start=${(a - base).toFixed(3)}:end=${(b - base).toFixed(3)},asetpts=PTS-STARTPTS[a${i}]`);
  });
  f.push(`${partes.map((_, i) => `[v${i}]${conAudio ? `[a${i}]` : ''}`).join('')}concat=n=${partes.length}:v=1:a=${conAudio ? 1 : 0}[vc]${conAudio ? '[ac]' : ''}`);
  const post = filtrosDeFormato(ed);
  if (v !== 1) post.push(`setpts=PTS/${v}`);
  f.push(`[vc]${post.length ? post.join(',') : 'null'}[v]`);
  if (conAudio) f.push(`[ac]${v !== 1 ? `atempo=${v}` : 'anull'}[a]`);
  const video = cod === 'h264_nvenc'
    ? ['-c:v', 'h264_nvenc', '-preset', 'p4', '-rc', 'vbr', '-cq', '22', '-b:v', '0']
    : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-threads', '4'];
  return ['-y', '-hide_banner', ...(base > 0 ? ['-ss', base.toFixed(3)] : []), '-i', origen, '-filter_complex', f.join(';'), '-map', '[v]', ...(conAudio ? ['-map', '[a]', '-c:a', 'aac', '-b:a', `${kbpsAudio()}k`] : []), ...video, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', salida];
}
// ---------- Montaje: pedazos de uno o varios clips (en cualquier orden, repetidos), con velocidad y sonido por pedazo,
// formato, textos y recuadros (llegan ya dibujados como PNG transparentes del tamaño del video) y fundido. ----------
const PNG_DATOS = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/;
function validarMontaje(ed, principal) {
  const tramos = (ed.tramos || []).slice(0, 60).map((x) => ({
    fuente: x && x.fuente ? String(x.fuente) : principal,
    desde: Math.max(0, Number(x && x.desde) || 0), hasta: Number(x && x.hasta) || 0,
    velocidad: VELOCIDADES.includes(Number(x && x.velocidad)) ? Number(x.velocidad) : 1, mudo: !!(x && x.mudo),
  }));
  if (!tramos.length) throw new Error('El clip quedó sin pedazos: dejá al menos uno.');
  for (const x of tramos) {
    if (!dentroDeCarpeta(x.fuente) || !fs.existsSync(x.fuente)) throw new Error('Uno de los pedazos es de un clip que ya no está en la carpeta.');
    if (esAudio(x.fuente) !== esAudio(principal)) throw new Error('No se pueden mezclar pedazos de videos y de canciones.');
    if (!(x.hasta - x.desde >= 0.2)) throw new Error('Hay un pedazo demasiado corto (menos de 0,2 s).');
  }
  const capas = (ed.capas || []).slice(0, 20).map((c) => {
    const m = PNG_DATOS.exec(String((c && c.png) || ''));
    if (!m || m[1].length > 12e6) return null;
    return { png: Buffer.from(m[1], 'base64'), desde: Math.max(0, Number(c.desde) || 0), hasta: Math.max(0, Number(c.hasta) || 0) };
  }).filter((c) => c && c.hasta > c.desde);
  return { tramos, capas };
}
const largoDeTramos = (tramos) => tramos.reduce((t, x) => t + (x.hasta - x.desde) / x.velocidad, 0);
function argumentosDeMontaje({ tramos, capas, infos, ed, pngs }, cod, salida) {
  const principal = infos[0];
  const W = Math.max(2, Math.round((principal.ancho || 1920) / 2) * 2); const H = Math.max(2, Math.round((principal.alto || 1080) / 2) * 2);
  const fps = Math.min(60, Math.max(24, Math.round(principal.fps || cfg().fps || 30)));
  const conAudio = infos.some((i) => i.audio);
  const entradas = []; const f = [];
  tramos.forEach((x, i) => {
    const d = x.hasta - x.desde; const dSal = d / x.velocidad;
    entradas.push('-ss', x.desde.toFixed(3), '-t', d.toFixed(3), '-i', x.fuente);
    f.push(`[${i}:v]setpts=(PTS-STARTPTS)/${x.velocidad},scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=${fps},trim=duration=${dSal.toFixed(3)}[v${i}]`);
    if (conAudio) {
      f.push(infos[i].audio
        ? `[${i}:a]asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo${x.velocidad !== 1 ? `,atempo=${x.velocidad}` : ''}${x.mudo ? ',volume=0' : ''},apad,atrim=duration=${dSal.toFixed(3)}[a${i}]`
        : `anullsrc=r=48000:cl=stereo,atrim=duration=${dSal.toFixed(3)}[a${i}]`);
    }
  });
  pngs.forEach((p) => entradas.push('-i', p));
  f.push(`${tramos.map((_, i) => `[v${i}]${conAudio ? `[a${i}]` : ''}`).join('')}concat=n=${tramos.length}:v=1:a=${conAudio ? 1 : 0}[vc]${conAudio ? '[ac]' : ''}`);
  let actual = 'vc';
  const post = filtrosDeFormato(ed);
  if (post.length) { f.push(`[vc]${post.join(',')}[vf]`); actual = 'vf'; }
  capas.forEach((c, k) => {
    f.push(`[${actual}][${tramos.length + k}:v]overlay=0:0:eval=init:enable='between(t,${c.desde.toFixed(2)},${c.hasta.toFixed(2)})'[vo${k}]`);
    actual = `vo${k}`;
  });
  const total = largoDeTramos(tramos);
  const fade = ed.fundido && total > 1.5 ? Math.min(0.5, total / 6) : 0;
  f.push(`[${actual}]${fade ? `fade=t=in:st=0:d=${fade.toFixed(2)},fade=t=out:st=${(total - fade).toFixed(2)}:d=${fade.toFixed(2)},` : ''}format=yuv420p[v]`);
  if (conAudio) f.push(`[ac]${fade ? `afade=t=in:st=0:d=${fade.toFixed(2)},afade=t=out:st=${(total - fade).toFixed(2)}:d=${fade.toFixed(2)}` : 'anull'}[a]`);
  const video = cod === 'h264_nvenc'
    ? ['-c:v', 'h264_nvenc', '-preset', 'p4', '-rc', 'vbr', '-cq', '22', '-b:v', '0']
    : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-threads', '4'];
  return ['-y', '-hide_banner', ...entradas, '-filter_complex', f.join(';'), '-map', '[v]', ...(conAudio ? ['-map', '[a]', '-c:a', 'aac', '-b:a', `${kbpsAudio()}k`] : []), ...video, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', salida];
}
// Medidas del clip (para dibujar textos y recuadros del tamaño justo).
async function medidas(archivo) {
  if (!dentroDeCarpeta(archivo)) throw new Error('Ese archivo no está en la carpeta de clips.');
  const i = await infoDe(await asegurarFfmpeg(), archivo);
  return { ancho: i.ancho, alto: i.alto, fps: i.fps, duracion: i.duracion, audio: i.audio };
}
async function argsPara(ruta, archivo, t, ed) {
  if (Array.isArray(ed.tramos)) {
    const { tramos, capas } = validarMontaje(ed, archivo);
    const infos = [];
    const cache = new Map();
    // Las medidas del video salen del clip que se está editando (los pedazos de otros clips se acomodan a él).
    const deFuente = async (fu) => { if (!cache.has(fu)) cache.set(fu, await infoDe(ruta, fu)); return cache.get(fu); };
    const base = await deFuente(archivo);
    for (const x of tramos) infos.push(await deFuente(x.fuente));
    infos[0] = { ...infos[0], ancho: base.ancho, alto: base.alto, fps: base.fps || infos[0].fps };
    const dir = path.join(require('os').tmpdir(), `jarvis-capas-${Date.now().toString(36)}`);
    const pngs = [];
    if (capas.length) { fs.mkdirSync(dir, { recursive: true }); capas.forEach((c, k) => { const p = path.join(dir, `capa${k}.png`); fs.writeFileSync(p, c.png); pngs.push(p); }); }
    return { largo: largoDeTramos(tramos), limpiar: () => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }, hacer: (cod, salida) => argumentosDeMontaje({ tramos, capas, infos, ed, pngs }, cod, salida) };
  }
  if (edicionSimple(ed)) return { largo: t.largo, hacer: (cod, salida) => argumentosDeRecorte(archivo, t.desde, t.largo, cod, salida) };
  const info = await infoDe(ruta, archivo);
  return { largo: largoEditado(t.desde, t.desde + t.largo, ed), hacer: (cod, salida) => argumentosDeEdicion(archivo, t.desde, t.desde + t.largo, ed, info.audio, cod, salida) };
}

// ---------- Canciones y audios ----------
// Un recorte simple copia el sonido tal cual (sin volver a comprimir: misma calidad, con título y tapa). Con pedazos, velocidad
// o fundido, o en los formatos que no se dejan copiar bien, se vuelve a codificar en el mismo formato y con calidad alta.
const CODEC_AUDIO = {
  '.mp3': ['-c:a', 'libmp3lame', '-q:a', '0'], '.m4a': ['-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart'], '.aac': ['-c:a', 'aac', '-b:a', '256k'],
  '.ogg': ['-c:a', 'libvorbis', '-q:a', '7'], '.opus': ['-c:a', 'libopus', '-b:a', '160k'], '.flac': ['-c:a', 'flac'], '.wav': ['-c:a', 'pcm_s16le'],
};
const COPIABLES = ['.mp3', '.m4a', '.aac', '.wav'];
const CON_TAPA = ['.mp3', '.m4a'];
function argumentosDeAudio(tramos, infos, ed, ext, salida) {
  const hz = ext === '.opus' ? 48000 : ([44100, 48000, 96000].includes(infos[0].hz) && ext !== '.mp3' ? infos[0].hz : Math.min(48000, infos[0].hz || 44100));
  const f = tramos.map((x, i) => {
    const dSal = ((x.hasta - x.desde) / x.velocidad).toFixed(3);
    return `[${i}:a:0]asetpts=PTS-STARTPTS,aresample=${hz},aformat=channel_layouts=stereo${x.velocidad !== 1 ? `,atempo=${x.velocidad}` : ''}${x.mudo ? ',volume=0' : ''},apad,atrim=duration=${dSal}[a${i}]`;
  });
  f.push(`${tramos.map((_, i) => `[a${i}]`).join('')}concat=n=${tramos.length}:v=0:a=1[ac]`);
  const total = largoDeTramos(tramos);
  const fade = ed.fundido && total > 1.5 ? Math.min(2, total / 6) : 0;
  f.push(`[ac]${fade ? `afade=t=in:st=0:d=${fade.toFixed(2)},afade=t=out:st=${(total - fade).toFixed(2)}:d=${fade.toFixed(2)}` : 'anull'}[a]`);
  return ['-y', '-hide_banner', ...tramos.flatMap((x) => ['-ss', x.desde.toFixed(3), '-t', (x.hasta - x.desde).toFixed(3), '-i', x.fuente]),
    '-filter_complex', f.join(';'), '-map', '[a]', ...(CON_TAPA.includes(ext) ? ['-map', '0:v?', '-c:v', 'copy', '-disposition:v', 'attached_pic'] : []), '-map_metadata', '0', ...CODEC_AUDIO[ext], salida];
}
async function recortarAudio(ruta, archivo, t, ed, destino) {
  const ext = path.extname(archivo).toLowerCase();
  const conPedazos = Array.isArray(ed.tramos);
  const velocidad = VELOCIDADES.includes(Number(ed.velocidad)) ? Number(ed.velocidad) : 1;
  const tramos = conPedazos ? validarMontaje({ tramos: ed.tramos }, archivo).tramos : partesQueQuedan(t.desde, t.desde + t.largo, ed.quitar).map(([desde, hasta]) => ({ fuente: archivo, desde, hasta, velocidad, mudo: false }));
  if (!tramos.length) throw new Error('Sacaste toda la canción: dejá algún pedazo.');
  const largo = largoDeTramos(tramos);
  const parte = `${destino.slice(0, -path.extname(destino).length)}.parte${ext}`;
  const recodificar = async () => { const infos = []; for (const x of tramos) infos.push(await infoDe(ruta, x.fuente)); return argumentosDeAudio(tramos, infos, ed, ext, parte); };
  const simple = tramos.length === 1 && tramos[0].fuente === archivo && tramos[0].velocidad === 1 && !tramos[0].mudo && !ed.fundido && COPIABLES.includes(ext);
  const intentos = [
    ...(simple ? [() => ['-y', '-hide_banner', '-ss', tramos[0].desde.toFixed(3), '-i', archivo, '-t', largo.toFixed(3), '-map', '0:a:0', ...(CON_TAPA.includes(ext) ? ['-map', '0:v?'] : []), '-c', 'copy', parte]] : []),
    recodificar,
  ];
  for (let i = 0; i < intentos.length; i++) {
    try {
      await correr(ruta, await intentos[i](), { espera: (90 + largo) * 1000 });
      if (!fs.existsSync(parte) || fs.statSync(parte).size < 500) throw new Error('El audio quedó vacío.');
      fs.renameSync(parte, destino);
      return largo;
    } catch (e) { try { fs.unlinkSync(parte); } catch {} if (i === intentos.length - 1) throw e; }
  }
  return largo;
}

// Favoritos: se guardan por ruta dentro de la carpeta de clips (se actualizan al renombrar o reemplazar).
const ARCHIVO_FAVORITOS = 'clips-favoritos.json';
function favoritos() { const l = leerJSON(ARCHIVO_FAVORITOS, []); return new Set(Array.isArray(l) ? l : []); }
function marcarFavorito(archivo, si) {
  if (!dentroDeCarpeta(archivo)) throw new Error('Ese archivo no está en la carpeta de clips.');
  const f = favoritos(); const k = path.resolve(archivo);
  if (si) f.add(k); else f.delete(k);
  guardarJSON(ARCHIVO_FAVORITOS, [...f]);
  return !!si;
}
function moverFavorito(antes, despues) { const f = favoritos(); if (f.delete(path.resolve(antes))) { f.add(path.resolve(despues)); guardarJSON(ARCHIVO_FAVORITOS, [...f]); } }

let recortando = false;
function soltarLecturas(archivo) { try { return require('./servidor').soltar(archivo); } catch { return 0; } }
// Repite una operación de archivos mientras Windows conteste "ocupado" (EBUSY/EPERM/EACCES).
async function conReintentos(fn, intentos = 12, espera = 250) {
  for (let i = 0; ; i++) {
    try { return fn(); } catch (e) {
      if (i >= intentos || !/^(EBUSY|EPERM|EACCES)$/.test(e.code || '')) throw e;
      await new Promise((r) => setTimeout(r, espera));
    }
  }
}
// Guarda el trozo como clip nuevo ("<nombre> (recorte).mp4") o, con reemplazar, deja el recorte en lugar del original.
async function recortar(archivo, { desde, hasta, reemplazar = false, mandar = null, plazo = 30000, edicion = {} } = {}) {
  if (!dentroDeCarpeta(archivo)) throw new Error('Ese archivo no está en la carpeta de clips.');
  if (recortando) throw new Error('Ya estoy recortando otro clip: esperá a que termine.');
  const t = tramo(desde, hasta);
  recortando = true;
  try {
    const ruta = await asegurarFfmpeg();
    const dir = path.dirname(archivo);
    const base = path.basename(archivo, path.extname(archivo));
    const audio = esAudio(archivo);
    const ext = audio ? path.extname(archivo) : '.mp4';
    const destino = nombreLibre(dir, base, reemplazar ? 'editando' : (['vertical', '9:16'].includes(edicion.formato) ? 'vertical' : 'recorte'), ext);
    if (audio) t.largo = await recortarAudio(ruta, archivo, t, edicion || {}, destino);
    else {
      const a = await argsPara(ruta, archivo, t, edicion || {});
      try { await codificar(ruta, a.hacer, destino, a.largo); } finally { if (a.limpiar) a.limpiar(); }
    }
    heredarPermiso(archivo, destino);
    if (!reemplazar && audio) return { archivo: destino, segundos: t.largo }; // una canción no pasa a ser "el último clip"
    if (!reemplazar) { ultimoClip = { archivo: destino, juego: (ultimoClip && ultimoClip.juego) || '', segundos: Math.round(t.largo) }; return { archivo: destino, segundos: t.largo }; } // "el último clip" pasa a ser el recorte
    const final = heredarPermiso(archivo, path.join(dir, `${base}${ext}`));
    // El original no se borra enseguida: queda apartado (oculto para la lista) para poder "Deshacer"; pasado el plazo va a la Papelera.
    const apartado = path.join(dir, `${base} (original)${path.extname(archivo)}${SUFIJO_DESHACER}`);
    try {
      // Windows no deja reemplazar un archivo abierto (la vista previa del editor, una miniatura): se cierran las lecturas
      // propias y se reintenta unos segundos por si el reproductor tarda en soltarlo.
      await conReintentos(() => {
        soltarLecturas(archivo);
        try { fs.unlinkSync(apartado); } catch {}
        fs.renameSync(archivo, apartado);
        fs.renameSync(destino, final);
      });
    } catch (e) {
      if (!fs.existsSync(archivo) && fs.existsSync(apartado)) { try { fs.renameSync(apartado, archivo); } catch {} }
      throw new Error(`Recorté el clip pero no pude reemplazar el original (${e.code || e.message}: ¿está abierto en otro programa?). Quedó como "${path.basename(destino)}".`);
    }
    if (ultimoClip && ultimoClip.archivo === archivo) ultimoClip.archivo = final;
    if (final !== archivo) moverFavorito(archivo, final);
    const id = `r${Date.now().toString(36)}`;
    const reloj = setTimeout(() => terminarRecorte(id), plazo);
    if (reloj.unref) reloj.unref();
    recortesDeshacibles.set(id, { original: archivo, apartado, final, reloj, mandar });
    return { archivo: final, segundos: t.largo, deshacer: id, plazo };
  } finally { recortando = false; }
}
// ---------- Deshacer un "Guardar" (recorte sobre el original) ----------
const SUFIJO_DESHACER = '.jarvis-deshacer';
const recortesDeshacibles = new Map(); // id -> { original, apartado, final, reloj, mandar }
async function terminarRecorte(id) {
  const r = recortesDeshacibles.get(id);
  if (!r) return;
  recortesDeshacibles.delete(id);
  clearTimeout(r.reloj);
  // A la Papelera con un nombre que se entienda ("<clip> (original).mp4"), así se puede recuperar desde ahí.
  const visible = r.apartado.slice(0, -SUFIJO_DESHACER.length);
  try {
    if (r.mandar && !fs.existsSync(visible)) { fs.renameSync(r.apartado, visible); await r.mandar(visible); } else fs.unlinkSync(r.apartado);
  } catch { try { fs.unlinkSync(fs.existsSync(visible) ? visible : r.apartado); } catch {} }
}
async function deshacerRecorte(id) {
  const r = recortesDeshacibles.get(id);
  if (!r) throw new Error('Ya no se puede deshacer: el original está en la Papelera.');
  recortesDeshacibles.delete(id);
  clearTimeout(r.reloj);
  await conReintentos(() => {
    soltarLecturas(r.final);
    if (r.final !== r.original) { try { fs.unlinkSync(r.final); } catch (e) { if (e.code !== 'ENOENT') throw e; } }
    else { try { fs.unlinkSync(r.final); } catch (e) { if (e.code !== 'ENOENT') throw e; } }
    fs.renameSync(r.apartado, r.original);
  });
  return { archivo: r.original, texto: 'Listo, el clip volvió a como estaba.' };
}
async function terminarRecortesPendientes() { for (const id of [...recortesDeshacibles.keys()]) await terminarRecorte(id); }
// Si Jarvis se cerró en medio del plazo, quedan originales apartados: al listar se ordenan (a la Papelera no, se dejan visibles).
function rescatarApartados(dir) {
  try {
    for (const n of fs.readdirSync(dir)) {
      if (!n.endsWith(SUFIJO_DESHACER)) continue;
      const ruta = path.join(dir, n);
      if ([...recortesDeshacibles.values()].some((r) => r.apartado === ruta)) continue;
      const visible = ruta.slice(0, -SUFIJO_DESHACER.length);
      try { if (!fs.existsSync(visible)) fs.renameSync(ruta, visible); } catch {}
    }
  } catch {}
}

// ---------- Ver, convertir y comprimir ----------
// Avanza leyendo "time=" de ffmpeg contra la duración del video.
function correrConAvance(ruta, args, duracion, alAvanzar, espera) {
  return new Promise((ok, mal) => {
    const hijo = spawn(ruta, args, { windowsHide: true });
    hijosFfmpeg.add(hijo);
    let err = ''; let ultimo = -1;
    hijo.stderr.on('data', (d) => {
      const t = String(d); err += t; if (err.length > 200000) err = err.slice(-100000);
      const m = /time=(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(t.slice(t.lastIndexOf('time=')));
      if (m && duracion > 0 && alAvanzar) { const p = Math.min(99, Math.round(((+m[1] * 3600 + +m[2] * 60 + +m[3]) / duracion) * 100)); if (p !== ultimo) { ultimo = p; alAvanzar(p); } }
    });
    const reloj = setTimeout(() => { try { hijo.kill(); } catch {} mal(new Error('ffmpeg tardó demasiado.')); }, espera);
    hijo.on('error', (e) => { clearTimeout(reloj); hijosFfmpeg.delete(hijo); mal(e); });
    hijo.on('close', (codigo) => {
      clearTimeout(reloj); hijosFfmpeg.delete(hijo);
      if (codigo === 0) ok(err); else mal(new Error(`ffmpeg falló (código ${codigo}): ${err.split(/\r?\n/).filter(Boolean).slice(-3).join(' | ')}`));
    });
    try { os.setPriority(hijo.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch {}
  });
}
async function infoDe(ruta, archivo) {
  const salida = await new Promise((ok) => {
    const hijo = spawn(ruta, ['-hide_banner', '-i', archivo], { windowsHide: true });
    let err = ''; hijo.stderr.on('data', (d) => { err += d; });
    hijo.on('close', () => ok(err)); hijo.on('error', () => ok(err));
  });
  const v = /Stream #\S+.*?Video: (\w+)[^\n]*?(\d{2,5})x(\d{2,5})/.exec(salida);
  const fps = /, (\d+(?:\.\d+)?) fps/.exec(salida);
  const hz = /Audio:[^\n]*?(\d+) Hz/.exec(salida);
  return { hz: hz ? +hz[1] : 0, duracion: duracionDe(salida), video: v ? v[1] : '', ancho: v ? +v[2] : 0, alto: v ? +v[3] : 0, fps: fps ? +fps[1] : 0, audio: /Stream #\S+.*?Audio:/.test(salida) };
}
const TRANSFORMACIONES = {
  editable: { sufijo: 'para editar', ext: '.mp4', titulo: 'Convertir para editar' },
  mp3: { sufijo: 'audio', ext: '.mp3', titulo: 'Sacar el audio' },
  gif: { sufijo: 'gif', ext: '.gif', titulo: 'Convertir a GIF' },
  comprimir: { sufijo: 'comprimido', ext: '.mp4', titulo: 'Comprimir' },
};
const NIVELES = { poco: { crf: 24, cq: 26, alto: 0, audio: 160 }, medio: { crf: 27, cq: 29, alto: 720, audio: 128 }, mucho: { crf: 30, cq: 32, alto: 480, audio: 96 } };
function argumentosDeTransformar(tipo, origen, info, opciones, cod, salida) {
  const base = ['-y', '-hide_banner', '-i', origen];
  if (tipo === 'mp3') return [...base, '-vn', '-c:a', 'libmp3lame', '-q:a', '2', salida];
  if (tipo === 'gif') {
    const ancho = Math.min(480, info.ancho || 480);
    return [...base, '-t', String(Math.min(info.duracion || 30, 30)), '-filter_complex', `fps=12,scale=${ancho}:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`, '-loop', '0', salida];
  }
  const audio = info.audio ? ['-c:a', 'aac', '-ar', '48000', '-b:a', `${tipo === 'comprimir' ? (NIVELES[opciones.nivel] || NIVELES.medio).audio : 192}k`] : ['-an'];
  if (tipo === 'editable') {
    // H.264 + AAC, cuadros por segundo fijos (After Effects y Premiere se llevan mal con los variables) y alta calidad.
    const v = cod === 'h264_nvenc' ? ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '19', '-b:v', '0'] : ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18'];
    return [...base, '-map', '0:v:0', '-map', '0:a:0?', '-fps_mode', 'cfr', ...v, '-pix_fmt', 'yuv420p', ...audio, '-movflags', '+faststart', salida];
  }
  // Comprimir: por nivel (calidad y tamaño de imagen) o para que pese menos de N MB.
  const n = NIVELES[opciones.nivel] || NIVELES.medio;
  const filtros = [];
  const alto = opciones.mb ? (info.alto > 720 ? 720 : 0) : n.alto;
  if (alto && info.alto > alto) filtros.push(`scale=-2:${alto}`);
  let v;
  if (opciones.mb) {
    const kbpsAudio = info.audio ? 96 : 0;
    const total = (Number(opciones.mb) * 8192 * 0.92) / Math.max(1, info.duracion || 1);
    const kbps = Math.max(150, Math.floor(total - kbpsAudio));
    v = [...(cod === 'h264_nvenc' ? ['-c:v', 'h264_nvenc', '-preset', 'p5'] : ['-c:v', 'libx264', '-preset', 'medium']), '-b:v', `${kbps}k`, '-maxrate', `${Math.round(kbps * 1.2)}k`, '-bufsize', `${kbps * 2}k`];
    if (info.audio) audio.splice(audio.indexOf('-b:a') + 1, 1, '96k');
  } else v = cod === 'h264_nvenc' ? ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', String(n.cq), '-b:v', '0'] : ['-c:v', 'libx264', '-preset', 'medium', '-crf', String(n.crf)];
  return [...base, '-map', '0:v:0', '-map', '0:a:0?', ...(filtros.length ? ['-vf', filtros.join(',')] : []), ...v, '-pix_fmt', 'yuv420p', ...audio, '-movflags', '+faststart', salida];
}
let transformando = null; // { archivo, tipo }
async function transformar(archivo, tipo, opciones = {}, alAvanzar = () => {}) {
  if (!dentroDeCarpeta(archivo)) throw new Error('Ese archivo no está en la carpeta de clips.');
  const t = TRANSFORMACIONES[tipo];
  if (!t) throw new Error('No sé hacer eso con el video.');
  if (esAudio(archivo) && tipo !== 'mp3') throw new Error('Eso es solo para videos.');
  if (transformando) throw new Error('Ya estoy convirtiendo otro video: esperá a que termine.');
  transformando = { archivo, tipo };
  try {
    const ruta = await asegurarFfmpeg();
    const info = await infoDe(ruta, archivo);
    if (!info.duracion && tipo !== 'mp3') throw new Error('No pude leer ese video.');
    if (tipo === 'mp3' && !info.audio) throw new Error('Ese video no tiene audio.');
    const dir = path.dirname(archivo);
    const base = path.basename(archivo, path.extname(archivo));
    let destino = path.join(dir, `${base} (${t.sufijo})${t.ext}`);
    for (let i = 2; fs.existsSync(destino); i++) destino = path.join(dir, `${base} (${t.sufijo} ${i})${t.ext}`);
    const parte = `${destino}.parte${t.ext}`;
    const dur = tipo === 'gif' ? Math.min(info.duracion, 30) : info.duracion;
    const espera = (120 + dur * 6) * 1000;
    const codificadores = (t.ext === '.mp4' && !process.env.JARVIS_SIN_NVENC) ? ['h264_nvenc', 'libx264'] : ['libx264'];
    for (const cod of codificadores) {
      try {
        await correrConAvance(ruta, argumentosDeTransformar(tipo, archivo, info, opciones, cod, parte), dur, alAvanzar, espera);
        if (!fs.existsSync(parte) || fs.statSync(parte).size < 500) throw new Error('El archivo quedó vacío.');
        fs.renameSync(parte, destino);
        break;
      } catch (e) {
        try { fs.unlinkSync(parte); } catch {}
        if (cod === codificadores[codificadores.length - 1]) throw e;
      }
    }
    if (tipo === 'comprimir' && fs.statSync(destino).size >= fs.statSync(archivo).size) {
      try { fs.unlinkSync(destino); } catch {}
      throw new Error(opciones.mb ? 'No pude dejarlo más liviano que el original.' : 'Ese video ya estaba bien comprimido: así no pesa menos. Probá "Mucho" o "Por peso".');
    }
    alAvanzar(100);
    // En lote, desde Almacenamiento: el comprimido queda en lugar del original (el original va a la Papelera).
    if (tipo === 'comprimir' && opciones.reemplazar && typeof opciones.mandar === 'function') {
      const antes = fs.statSync(archivo).size;
      const final = path.join(dir, `${base}.mp4`);
      soltarLecturas(archivo);
      await opciones.mandar(archivo);
      await conReintentos(() => fs.renameSync(destino, final));
      return { archivo: final, nombre: path.basename(final), bytes: fs.statSync(final).size, antes, esVideo: true, reemplazado: true };
    }
    heredarPermiso(archivo, destino);
    return { archivo: destino, nombre: path.basename(destino), bytes: fs.statSync(destino).size, antes: fs.statSync(archivo).size, esVideo: esVideo(destino) };
  } finally { transformando = null; }
}
// Vista previa para el editor de lo que el visor no puede reproducir (por ejemplo los clips en HEVC/H.265 de la app de NVIDIA):
// una copia liviana en H.264 en la carpeta temporal (se reusa mientras el clip no cambie). El recorte se hace igual sobre el original.
const vistasEnCurso = new Map();
async function vistaPrevia(archivo, alAvanzar = () => {}) {
  if (esAudio(archivo)) throw new Error('Es una canción: no tiene imagen.');
  if (!dentroDeCarpeta(archivo)) throw new Error('Ese archivo no está en la carpeta de clips.');
  const st = fs.statSync(archivo);
  const clave = require('crypto').createHash('sha1').update(`${archivo}|${st.size}|${st.mtimeMs}`).digest('hex').slice(0, 16);
  fs.mkdirSync(TEMPORAL, { recursive: true });
  const destino = path.join(TEMPORAL, `vista-${clave}.mp4`);
  if (fs.existsSync(destino)) return destino;
  if (vistasEnCurso.has(clave)) return vistasEnCurso.get(clave);
  const tarea = (async () => {
    const ruta = await asegurarFfmpeg();
    const info = await infoDe(ruta, archivo);
    const parte = `${destino}.parte.mp4`;
    const args = ['-y', '-hide_banner', '-i', archivo, '-map', '0:v:0', '-map', '0:a:0?', '-vf', `scale=-2:${Math.min(720, info.alto || 720)}`, '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '28', '-g', '30', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', parte];
    try { await correrConAvance(ruta, args, info.duracion, alAvanzar, (60 + info.duracion * 3) * 1000); fs.renameSync(parte, destino); } catch (e) { try { fs.unlinkSync(parte); } catch {} throw e; }
    // Solo se guardan las últimas vistas previas (pesan).
    try { const viejas = fs.readdirSync(TEMPORAL).filter((n) => /^vista-.*\.mp4$/.test(n)).map((n) => ({ n, t: fs.statSync(path.join(TEMPORAL, n)).mtimeMs })).sort((a, b) => b.t - a.t).slice(5); for (const v of viejas) fs.unlinkSync(path.join(TEMPORAL, v.n)); } catch {}
    return destino;
  })().finally(() => vistasEnCurso.delete(clave));
  vistasEnCurso.set(clave, tarea);
  return tarea;
}

// Manda solo el trozo elegido por WhatsApp, sin guardarlo en la carpeta.
async function enviarRecorte(archivo, { desde, hasta, edicion = {} } = {}, contacto, enviarVideo, enviarArchivo) {
  if (!dentroDeCarpeta(archivo)) throw new Error('Ese archivo no está en la carpeta de clips.');
  if (!contacto) throw new Error('Decime a quién se lo mando.');
  if (recortando) throw new Error('Ya estoy recortando otro clip: esperá a que termine.');
  const t = tramo(desde, hasta);
  recortando = true;
  const ruta = await asegurarFfmpeg().catch((e) => { recortando = false; throw e; });
  fs.mkdirSync(TEMPORAL, { recursive: true });
  const audio = esAudio(archivo);
  const tmp = path.join(TEMPORAL, `recorte-${Date.now()}${audio ? path.extname(archivo) : '.mp4'}`);
  let p = null;
  try {
    if (audio) {
      await recortarAudio(ruta, archivo, t, edicion || {}, tmp);
      recortando = false;
      return await enviarArchivo(contacto, tmp, path.basename(archivo));
    }
    const a = await argsPara(ruta, archivo, t, edicion || {});
    try { await codificar(ruta, a.hacer, tmp, a.largo); } finally { if (a.limpiar) a.limpiar(); }
    recortando = false;
    p = await prepararParaEnviar(tmp);
    return await enviarVideo(contacto, fs.readFileSync(p.archivo));
  } finally {
    recortando = false;
    try { fs.unlinkSync(tmp); } catch {}
    if (p && p.temporal) { try { fs.unlinkSync(p.archivo); } catch {} }
  }
}

function estado() {
  return {
    activo: cfg().activo, permitido: permitidoAhora(), enPausa: enPausaPorBloqueo, corriendo: activa && !corte, grabando: !!grabacion, pausado: !!(grabacion && grabacion.pausado),
    segundos: pedazos.length ? Math.round((Date.now() - pedazos[0].inicio) / 1000) : 0, ultimo: ultimoClip ? path.basename(ultimoClip.archivo) : '',
    error: corte ? 'Se cortó la captura de pantalla: la estoy reiniciando.' : ultimoError, captura: estadoVentana.captura || '', formato: estadoVentana.formato || '',
  };
}
const tamanoDe = (captura) => String(captura || '').split('@')[0];
function recibirEstado(e) {
  // Si la captura volvió con otro tamaño (otro monitor), los pedazos de antes no se pueden unir con los nuevos.
  if (e.captura && estadoVentana.captura && tamanoDe(e.captura) !== tamanoDe(estadoVentana.captura)) {
    for (const p of pedazos) { try { fs.unlinkSync(p.archivo); } catch {} }
    pedazos = [];
  }
  estadoVentana = { ...estadoVentana, ...e };
  if (e.corte) capturaCortada(e.corte);
  else if (e.activo && activa) corte = ''; // los intentos se olvidan recién con el primer pedazo: si vuelve a cortarse enseguida, espera más
}
const ultimo = () => ultimoClip;

module.exports = {
  asegurarFfmpeg, rutaFfmpeg, correrFfmpeg: correr, duracionDe,
  aLaPapelera, deshacerBorrado, finalizarBorrados, SUFIJO_BORRANDO,
  matarFfmpeg, pausarPorBloqueo, listar, abrirDeAfuera, onda, esAudio, esMedio, miniatura, cuadroDe, medidas, argumentosDeMontaje, validarMontaje, dentroDeCarpeta, enviarGuardado, renombrar, recortar, enviarRecorte,
  deshacerRecorte, terminarRecortesPendientes, enCarpeta, marcarFavorito, VELOCIDADES, transformar, vistaPrevia, TRANSFORMACIONES, SUFIJO_DESHACER,
  configurar, usarAtajos, sincronizar, apagar, guardar, guardarYAvisar, capturar, capturarYAvisar, capturaParaEnviar, ultimaDeCaptura, marcarPedidoDeVoz, olvidarPedido, finDelPedido, elegirPedazos, silenciarJarvis, jarvisHabla, mudosEnLinea, argumentosDeUnion, _reiniciarJarvis: () => { intervalosJarvis = []; jarvisDesde = 0; }, prepararParaEnviar, empezarGrabacion, cancelarGrabacion, pausarGrabacion, terminarGrabacion,
  recibirPedazo, recibirTrozo, finDeTrozos, recibirEstado, capturaCortada, estado, ultimo, registrarAtajo, permitidoAhora,
  _pruebas: { partesQueQuedan, argumentosDeEdicion, largoEditado, argumentosDeTransformar, infoDe, filtroDeRecorte, filtrosDeFormato, recorteValido, argumentosDeRecorte, nombreSeguro, argumentosDeUnion, elegirJuego, nombreDeJuego, lineaAMuestra, nombreDeArchivo, destinoDe, limpiarNombre, correr, duracionDe, recibirPedazo, revisarCaptura, setActiva: (v) => { activa = v; }, setMuestras: (m) => { muestras = m; }, setOrdenar: (f) => { ordenar = f; }, pedazos: () => pedazos },
};
