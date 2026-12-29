// Crea TODA la música y los efectos con matemáticas (osciladores, ruido y envolventes).
// No lee ni descarga ningún sonido. Uso: npm run audio
import { mkdirSync, writeFileSync } from "node:fs";
const SR = 48000;
const DIR = "public/audio";
mkdirSync(DIR, { recursive: true });

let semilla = 7;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647) * 2 - 1;
const pista = (seg) => [new Float32Array(Math.round(seg * SR)), new Float32Array(Math.round(seg * SR))];
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const TAU = Math.PI * 2;

// Suma a la pista una voz: fn(t) devuelve la muestra
const voz = ([L, R], t0, dur, vol, pan, fn) => {
  const a = Math.round(t0 * SR);
  const n = Math.round(dur * SR);
  const gl = vol * Math.cos(((pan + 1) * Math.PI) / 4) * 1.414;
  const gr = vol * Math.sin(((pan + 1) * Math.PI) / 4) * 1.414;
  for (let i = 0; i < n && a + i < L.length; i++) {
    const cola = Math.min(1, (n - i) / (0.006 * SR));
    const v = fn(i / SR, i) * cola;
    L[a + i] += v * gl;
    R[a + i] += v * gr;
  }
};

const guardar = (nombre, [L, R], pico, cola = 0.01) => {
  let max = 0;
  for (let i = 0; i < L.length; i++) max = Math.max(max, Math.abs(L[i]), Math.abs(R[i]));
  const b = Buffer.alloc(44 + L.length * 4);
  b.write("RIFF", 0); b.writeUInt32LE(36 + L.length * 4, 4); b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(L.length * 4, 40);
  const nc = cola * SR;
  for (let i = 0; i < L.length; i++) {
    const g = (pico / max) * Math.min(1, (L.length - i) / nc);
    b.writeInt16LE(Math.round(L[i] * g * 32767), 44 + i * 4);
    b.writeInt16LE(Math.round(R[i] * g * 32767), 46 + i * 4);
  }
  writeFileSync(`${DIR}/${nombre}.wav`, b);
  console.log(nombre, (L.length / SR).toFixed(2) + " s");
};

// ---------- Instrumentos ----------
// Cuerda pulsada (algoritmo Karplus-Strong), tipo ukelele
const cuerda = (p, t, nota, vol, pan = 0, dur = 1.1, brillo = 0.5) => {
  const N = Math.round(SR / hz(nota));
  const buf = new Float32Array(N);
  for (let i = 0; i < N; i++) buf[i] = azar();
  for (let k = 0; k < 2; k++) for (let i = 1; i < N; i++) buf[i] = (buf[i] + buf[i - 1]) * 0.5;
  let j = 0;
  voz(p, t, dur, vol * 1.5, pan, () => {
    const sig = (j + 1) % N;
    const v = buf[j];
    buf[j] = (buf[j] * brillo + buf[sig] * (1 - brillo)) * 0.9955;
    j = sig;
    return v;
  });
};
const marimba = (p, t, nota, vol, pan = 0, dur = 0.8) => {
  const f = hz(nota);
  voz(p, t, dur, vol, pan, (s) => Math.min(1, s / 0.002) * (Math.sin(TAU * f * s) * Math.exp(-s * 6) + 0.28 * Math.sin(TAU * f * 3.93 * s) * Math.exp(-s * 22) + 0.1 * Math.sin(TAU * f * 9.2 * s) * Math.exp(-s * 50)));
};
const bajo = (p, t, nota, vol, dur) => {
  const f = hz(nota);
  voz(p, t, dur, vol, 0, (s) => Math.min(1, s / 0.006) * Math.exp(-s * 2.6) * Math.min(1, (dur - s) / 0.04) * Math.tanh(1.6 * (Math.sin(TAU * f * s) + 0.3 * Math.sin(TAU * 2 * f * s))));
};
const bombo = (p, t, vol) => voz(p, t, 0.32, vol, 0, (s) => Math.sin(TAU * (48 * s + 7.5 * (1 - Math.exp(-s * 34)))) * Math.exp(-s * 11));
const ruidoAgudo = () => { let x1 = 0; return () => { const x = azar(); const y = x - x1; x1 = x; return y * 0.5; }; };
const shaker = (p, t, vol, pan = 0.35) => { const r = ruidoAgudo(); voz(p, t, 0.07, vol, pan, (s) => r() * Math.min(1, s / 0.012) * Math.exp(-s * 55)); };
const palma = (p, t, vol) => {
  let a = 0, b = 0;
  voz(p, t, 0.22, vol, -0.12, (s) => {
    a += 0.42 * (azar() - a); b += 0.1 * (a - b);
    const golpes = s < 0.024 ? Math.exp(-(s % 0.011) * 260) : Math.exp(-(s - 0.024) * 24);
    return (a - b) * golpes * 1.9;
  });
};
const colchon = (p, t, notas, vol, dur) => notas.forEach((n, i) => {
  const f = hz(n);
  voz(p, t, dur, vol, i % 2 ? 0.5 : -0.5, (s) => Math.min(1, s / 0.18) * Math.min(1, (dur - s) / 0.3) * (Math.sin(TAU * f * s) + 0.35 * Math.sin(TAU * f * 2.003 * s) + 0.5 * Math.sin(TAU * f * 1.004 * s)));
});
// Eco corto para dar aire
const aire = ([L, R], mezcla) => {
  for (const [ms, g] of [[89, 0.55], [143, 0.42], [211, 0.3], [317, 0.2]]) {
    const d = Math.round((ms / 1000) * SR);
    for (let i = L.length - 1; i >= d; i--) { const l = L[i - d]; L[i] += R[i - d] * g * mezcla; R[i] += l * g * mezcla; }
  }
};

// ---------- MÚSICA: 120 ppm, Re mayor, 4 compases + cierre en 8,0 s (cuadro 240, el logo) ----------
{
  const p = pista(10);
  const cuerpo = pista(10);
  const N = 0.5;
  const acordes = [
    { b: 38, n: [62, 66, 69, 74] }, // Re
    { b: 35, n: [62, 66, 71, 74] }, // Si menor
    { b: 43, n: [62, 67, 71, 74] }, // Sol
    { b: 45, n: [61, 64, 69, 76] }, // La
  ];
  const ritmo = [0, 1, 1.5, 2.5, 3, 3.5];
  const melodia = [
    [[0, 78], [0.75, 81], [1.5, 83], [2.5, 81], [3, 78], [3.5, 76]],
    [[0, 74], [0.75, 78], [1.5, 81], [2.5, 78], [3, 76], [3.5, 74]],
    [[0, 79], [0.75, 83], [1.5, 86], [2.5, 83], [3, 81], [3.5, 79]],
    [[0, 81], [0.75, 83], [1.5, 85], [2, 81], [2.5, 83], [3, 85], [3.5, 88]],
  ];
  acordes.forEach(({ b, n }, c) => {
    const t = c * 2;
    ritmo.forEach((r, k) => n.forEach((m, i) => cuerda(cuerpo, t + r * N + (k % 2 ? 3 - i : i) * 0.011, m, 0.17 * (k === 0 ? 1.15 : 0.9), -0.3 + i * 0.12, 0.75)));
    melodia[c].forEach(([r, m]) => marimba(cuerpo, t + r * N, m, c === 0 ? 0.2 : 0.25, 0.22));
    colchon(p, t, n.map((x) => x - 12), 0.022, 2.1);
    [[0, 0, 0.7], [1.5, 0, 0.4], [2.5, 7, 0.4], [3, 12, 0.4]].forEach(([r, d, l]) => bajo(p, t + r * N, b + d, c === 0 ? 0.2 : 0.29, l));
    for (let k = 0; k < 4; k++) {
      if (c > 0 || k % 2 === 0) bombo(p, t + k * N, c === 0 ? 0.36 : 0.5);
      if (k % 2 === 1 && !(c === 0 && k === 1)) palma(p, t + k * N, 0.24);
      shaker(p, t + k * N, 0.1); shaker(p, t + (k + 0.5) * N, 0.2);
      if (c > 1) { shaker(p, t + (k + 0.25) * N, 0.07, -0.3); shaker(p, t + (k + 0.75) * N, 0.08, -0.3); }
    }
  });
  // Redoble hacia el logo
  [7.5, 7.625, 7.75, 7.875].forEach((t, i) => palma(p, t, 0.1 + i * 0.05));
  // Cierre con el logo
  bombo(p, 8, 0.6); palma(p, 8, 0.28); bajo(p, 8, 38, 0.34, 1.7);
  [50, 57, 62, 66, 69, 74, 78].forEach((m, i) => cuerda(cuerpo, 8 + i * 0.018, m, 0.24, -0.4 + i * 0.13, 1.9, 0.5));
  colchon(p, 8, [50, 57, 62, 66], 0.034, 1.85);
  [[0, 86], [0.25, 81], [0.5, 78], [0.75, 81], [1, 86]].forEach(([r, m]) => marimba(cuerpo, 8 + r, m, 0.26, 0.2, 1));
  bombo(p, 9, 0.4); bajo(p, 9, 38, 0.2, 0.8); [62, 66, 69, 74].forEach((m, i) => cuerda(cuerpo, 9 + i * 0.01, m, 0.15, 0, 0.9));
  aire(cuerpo, 0.3);
  for (let i = 0; i < p[0].length; i++) { p[0][i] = Math.tanh((p[0][i] + cuerpo[0][i]) * 1.1); p[1][i] = Math.tanh((p[1][i] + cuerpo[1][i]) * 1.1); }
  guardar("musica", p, 0.8, 0.55);
}

// ---------- EFECTOS ----------
// Barrido de aire: ruido con filtro que se abre y se cierra
const barrido = (nombre, dur, f0, f1, pico, dir) => {
  const p = pista(dur);
  for (let ch = 0; ch < 2; ch++) {
    let low = 0, band = 0;
    for (let i = 0; i < p[0].length; i++) {
      const t = i / p[0].length;
      const env = t < pico ? (t / pico) ** 2 : ((1 - t) / (1 - pico)) ** 1.8;
      const f = f0 * (f1 / f0) ** (t < pico ? t / pico : 1 - 0.6 * ((t - pico) / (1 - pico)));
      const g = 2 * Math.sin((Math.PI * Math.min(f, 7000)) / SR);
      low += g * band;
      band += g * (azar() - low - 0.75 * band);
      const pan = ch === 0 ? 1 - dir * (t - 0.5) : 1 + dir * (t - 0.5);
      p[ch][i] = band * env * pan;
    }
  }
  guardar(nombre, p, 0.8);
};
barrido("barrido-alejar", 0.95, 260, 2600, 0.5, 0.9);
barrido("barrido-fondo", 0.7, 400, 3800, 0.4, -0.9);
barrido("barrido-tarjeta", 0.5, 500, 3000, 0.5, 0);
barrido("barrido-entrar", 0.85, 220, 4600, 0.82, 0.3);
{ // Toque en la pantalla
  const p = pista(0.16); const r = ruidoAgudo();
  voz(p, 0, 0.16, 0.9, 0, (s) => Math.sin(TAU * (190 * s + 5 * (1 - Math.exp(-s * 90)))) * Math.exp(-s * 38) + r() * 0.8 * Math.exp(-s * 420) + 0.35 * Math.sin(TAU * 1250 * s) * Math.exp(-s * 90));
  guardar("toque", p, 0.8);
}
[0, 1, 2].forEach((k) => { // Teclas
  const p = pista(0.07); const r = ruidoAgudo(); const f = 1500 + k * 260;
  voz(p, 0, 0.07, 0.8, (k - 1) * 0.2, (s) => r() * Math.exp(-s * 300) + 0.5 * Math.sin(TAU * f * s) * Math.exp(-s * 130) + 0.5 * Math.sin(TAU * 260 * s) * Math.exp(-s * 80));
  guardar(`tecla-${k + 1}`, p, 0.7);
});
[74, 78, 81, 86].forEach((m, k) => { // Tarjetas: burbujas afinadas con la música
  const p = pista(0.32); const f = hz(m);
  voz(p, 0, 0.32, 0.8, (k - 1.5) * 0.25, (s) => Math.min(1, s / 0.003) * Math.sin(TAU * f * (s - 0.012 * (1 - Math.exp(-s * 60)) * 0.5)) * Math.exp(-s * 16) + 0.2 * Math.sin(TAU * f * 2 * s) * Math.exp(-s * 30));
  guardar(`tarjeta-${k + 1}`, p, 0.75);
});
{ // Reserva lista: dos campanitas que suben
  const p = pista(0.9);
  [[0, 81], [0.1, 88]].forEach(([t, m]) => { const f = hz(m); voz(p, t, 0.78, 0.7, 0, (s) => Math.min(1, s / 0.002) * (Math.sin(TAU * f * s) * Math.exp(-s * 6) + 0.35 * Math.sin(TAU * f * 2.76 * s) * Math.exp(-s * 14))); });
  guardar("reserva-lista", p, 0.75, 0.1);
}
{ // Cierre: golpe grave y destello que acompaña al logo
  const p = pista(1.7);
  voz(p, 0, 0.6, 0.7, 0, (s) => Math.sin(TAU * (52 * s + 5 * (1 - Math.exp(-s * 26)))) * Math.exp(-s * 7));
  [86, 90, 93, 98, 102].forEach((m, i) => { const f = hz(m); voz(p, 0.03 + i * 0.055, 1.3, 0.16, -0.6 + i * 0.3, (s) => Math.min(1, s / 0.003) * Math.sin(TAU * f * s) * Math.exp(-s * 4.2)); });
  guardar("cierre", p, 0.8, 0.3);
}
