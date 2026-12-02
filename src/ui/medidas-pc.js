// Las medidas del Estado de la PC, iguales para la página de Ajustes y el widget del notch.
// Cada una sabe su nombre, su valor para la barra/gráfico (0 a 100) y cómo se lee en % o en GB.
const gb = (mb) => `${(mb / 1024).toFixed(1).replace('.', ',')} GB`;
const pct = (v) => `${Math.round(v)} %`;

export const MEDIDAS = {
  cpu: { corto: 'CPU', nombre: 'Procesador', hay: (e) => !!e.cpu, valor: (e) => e.cpu.uso, texto: (e) => pct(e.cpu.uso) },
  ram: {
    corto: 'RAM', nombre: 'Memoria', hay: (e) => !!e.ram, valor: (e) => e.ram.uso,
    texto: (e, u) => (u === 'gb' ? gb(e.ram.usadaMB) : pct(e.ram.uso)), otro: (e, u) => (u === 'gb' ? pct(e.ram.uso) : `${gb(e.ram.usadaMB)} de ${gb(e.ram.totalMB)}`),
  },
  temp: { corto: 'Temp. GPU', nombre: 'Temperatura de la placa', hay: (e) => !!(e.gpu && e.gpu.temp != null), valor: (e) => e.gpu.temp, texto: (e) => `${e.gpu.temp}°`, tono: [75, 85] },
  gpu: { corto: 'GPU', nombre: 'Uso de la placa', hay: (e) => !!(e.gpu && e.gpu.uso != null), valor: (e) => e.gpu.uso, texto: (e) => pct(e.gpu.uso) },
  vram: {
    corto: 'VRAM', nombre: 'Memoria de la placa', hay: (e) => !!(e.gpu && e.gpu.memTotal), valor: (e) => (e.gpu.memUsada / e.gpu.memTotal) * 100,
    texto: (e, u) => (u === 'gb' ? gb(e.gpu.memUsada) : pct((e.gpu.memUsada / e.gpu.memTotal) * 100)), otro: (e, u) => (u === 'gb' ? pct((e.gpu.memUsada / e.gpu.memTotal) * 100) : `${gb(e.gpu.memUsada)} de ${gb(e.gpu.memTotal)}`),
  },
  jarvis: {
    corto: 'Jarvis', nombre: 'Jarvis', hay: (e) => !!e.jarvis,
    valor: (e, u) => (u === 'gb' ? (e.jarvis.memMB / Math.max(1, e.ram.totalMB)) * 100 : e.jarvis.cpu),
    texto: (e, u) => (u === 'gb' ? gb(e.jarvis.memMB) : `${String(e.jarvis.cpu).replace('.', ',')} %`), otro: (e, u) => (u === 'gb' ? `${String(e.jarvis.cpu).replace('.', ',')} % del procesador` : `${gb(e.jarvis.memMB)} de memoria`),
  },
};
export const ORDEN_MEDIDAS = ['cpu', 'ram', 'temp', 'gpu', 'vram', 'jarvis'];
// Qué muestra un widget viejo (sin elegir): lo de siempre.
export const verDe = (w) => (w && w.ver && typeof w.ver === 'object' ? w.ver : { cpu: true, ram: true, temp: true, jarvis: (w && w.alto) === 2 });
// Las medidas elegidas, en el orden que eligió el usuario (los widgets viejos: el orden de siempre).
export const medidasDe = (w) => {
  const ver = verDe(w);
  const orden = Array.isArray(w && w.orden) ? w.orden.filter((k) => MEDIDAS[k]) : [];
  return [...orden, ...ORDEN_MEDIDAS.filter((k) => !orden.includes(k))].filter((k) => ver[k]);
};
export const tonoDe = (k, v) => { const [a, b] = MEDIDAS[k].tono || [70, 90]; return v >= b ? 'alto' : v >= a ? 'medio' : ''; };
// Una línea chica (SVG en texto) con los últimos valores, de 0 a 100.
export function lineaSvg(valores, clase = 'linea-pc') {
  if (!valores || valores.length < 2) return '';
  const n = valores.length - 1;
  const pts = valores.map((v, i) => `${((i / n) * 100).toFixed(1)},${(30 - (Math.max(0, Math.min(100, v)) / 100) * 28).toFixed(1)}`).join(' ');
  return `<svg class="${clase}" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>`;
}
