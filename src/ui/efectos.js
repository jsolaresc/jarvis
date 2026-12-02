// Efectos de sonido de Jarvis, sintetizados en el momento (no son grabaciones: no hay archivos ni licencias de por medio).
// ba dum tss (redoble), grillos, trombón triste, aplausos y tadá. Los archivos propios se tocan aparte (ver tocarArchivo).
function ruido(ctx, segundos) {
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * segundos), ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function golpe(ctx, destino, t, { desde, hasta, dura, vol }) { // un tambor (tom): un tono que cae rápido
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(desde, t); o.frequency.exponentialRampToValueAtTime(hasta, t + dura);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dura);
  o.connect(g); g.connect(destino); o.start(t); o.stop(t + dura + 0.02);
  const r = ctx.createBufferSource(); r.buffer = ruido(ctx, 0.05); const gr = ctx.createGain(); const f = ctx.createBiquadFilter();
  f.type = 'bandpass'; f.frequency.value = 1800; gr.gain.setValueAtTime(vol * 0.5, t); gr.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  r.connect(f); f.connect(gr); gr.connect(destino); r.start(t);
}
function platillo(ctx, destino, t, dura = 1.1, vol = 0.5) {
  const r = ctx.createBufferSource(); r.buffer = ruido(ctx, dura);
  const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000;
  const f2 = ctx.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 9000; f2.gain.value = 8;
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dura);
  r.connect(f); f.connect(f2); f2.connect(g); g.connect(destino); r.start(t);
}
function nota(ctx, destino, t, { hz, dura, vol = 0.18, vibrato = 0, tipo = 'sawtooth', corte = 1400 }) {
  const o = ctx.createOscillator(); const f = ctx.createBiquadFilter(); const g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(hz, t);
  if (vibrato) { const l = ctx.createOscillator(); const lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.value = vibrato; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dura); }
  f.type = 'lowpass'; f.frequency.setValueAtTime(corte * 0.5, t); f.frequency.linearRampToValueAtTime(corte, t + 0.06); f.Q.value = 2;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.04); g.gain.setValueAtTime(vol, t + dura - 0.08); g.gain.linearRampToValueAtTime(0, t + dura);
  o.connect(f); f.connect(g); g.connect(destino); o.start(t); o.stop(t + dura + 0.02);
}
const EFECTOS = {
  redoble(ctx, d, t) { golpe(ctx, d, t, { desde: 220, hasta: 140, dura: 0.22, vol: 0.9 }); golpe(ctx, d, t + 0.17, { desde: 160, hasta: 95, dura: 0.28, vol: 0.9 }); platillo(ctx, d, t + 0.4, 1.2, 0.55); return 1.7; },
  grillos(ctx, d, t) {
    for (const [hz, dt] of [[4400, 0.3], [4700, 0.62]]) for (let c = 0; c < 4; c++) for (let p = 0; p < 4; p++) {
      const s = t + dt + c * 0.55 + p * 0.045; const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = hz; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.07, s + 0.008); g.gain.linearRampToValueAtTime(0, s + 0.03);
      o.connect(g); g.connect(d); o.start(s); o.stop(s + 0.035);
    }
    return 2.9;
  },
  trombon(ctx, d, t) { [[233, 0.45], [220, 0.45], [208, 0.45]].forEach(([hz, dura], i) => nota(ctx, d, t + i * 0.5, { hz, dura })); nota(ctx, d, t + 1.5, { hz: 196, dura: 1.3, vibrato: 7 }); return 2.9; },
  aplausos(ctx, d, t) {
    const dura = 2.6;
    for (let i = 0; i < 260; i++) {
      const x = Math.random(); const s = t + x * dura; const env = Math.sin(Math.PI * Math.min(1, x * 1.3));
      if (Math.random() > env) continue;
      const r = ctx.createBufferSource(); r.buffer = ruido(ctx, 0.03); const f = ctx.createBiquadFilter(); const g = ctx.createGain();
      f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 2500; f.Q.value = 1.2;
      g.gain.setValueAtTime(0.25 * env, s); g.gain.exponentialRampToValueAtTime(0.001, s + 0.03);
      r.connect(f); f.connect(g); g.connect(d); r.start(s);
    }
    return dura + 0.1;
  },
  tada(ctx, d, t) { nota(ctx, d, t, { hz: 523, dura: 0.14, vol: 0.14, corte: 2600 }); for (const hz of [523, 659, 784]) nota(ctx, d, t + 0.17, { hz, dura: 0.9, vol: 0.1, corte: 2600, vibrato: 3 }); return 1.2; },
};
EFECTOS.risas = EFECTOS.redoble; // sin una risa grabada propia, va el clásico

export function tocarEfecto(ctx, destino, nombre) {
  const f = EFECTOS[nombre];
  if (!f || !ctx) return 0;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return f(ctx, destino, ctx.currentTime + 0.05);
}
export async function tocarArchivo(ctx, destino, datos) {
  if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
  const buf = await ctx.decodeAudioData(datos.buffer ? datos.buffer.slice(datos.byteOffset, datos.byteOffset + datos.byteLength) : datos);
  const s = ctx.createBufferSource(); s.buffer = buf; s.connect(destino); s.start();
  return buf.duration;
}
export const NOMBRES_EFECTOS = Object.keys(EFECTOS);
