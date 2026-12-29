import { interpolate } from "remotion";
import { anim, T, TR2, VAIVEN } from "./tema";

// Medidas de la pantalla del celular (unidades propias)
export const PANT = { w: 520, h: 1126 };

type Cam = { s: number; x: number; y: number };

// x,y = dónde cae en el video la esquina de la pantalla del celular
const PLAYA: Cam = { s: 1920 / 520, x: 0, y: -60 * (1920 / 520) };
const BUSQUEDA: Cam = { s: 1.15, x: 1090, y: 74 };
const ESCRIBIR: Cam = { s: 1.2, x: 1064, y: 34 };
const RESERVA: Cam = { s: 1.15, x: 232, y: 74 };
const DENTRO: Cam = { s: 4.3, x: 960 - 260 * 4.3, y: 540 - 420 * 4.3 };

// Zoom alrededor de un punto fijo: se siente como una cámara real
const zoom = (a: Cam, b: Cam, t: number): Cam => {
  const s = a.s * Math.pow(b.s / a.s, t);
  const k = Math.abs(b.s - a.s) < 0.15 ? t : (s - a.s) / (b.s - a.s);
  return { s, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
};

export const camara = (f: number): Cam => {
  if (f < 80) return zoom(PLAYA, BUSQUEDA, anim(f, [T.alejar, 79], [0, 1], VAIVEN));
  if (f < T.buscar + 2)
    return zoom(BUSQUEDA, ESCRIBIR, anim(f, [80, 112], [0, 1], VAIVEN));
  if (f < T.entrar) {
    const base = zoom(ESCRIBIR, RESERVA, anim(f, [T.buscar + 2, 148], [0, 1], VAIVEN));
    // Pan lateral durante la transicion Busqueda -> Reserva (T2).
    // Rango derivado de TR2 para no desincronizarlo de la opacidad.
    const panStart = TR2.sale[0];
    const panPeak = (TR2.sale[1] + TR2.entra[0]) / 2; // centro del solapamiento
    const panEnd = TR2.entra[1];
    if (f >= panStart && f <= panEnd) {
      const pan = interpolate(f, [panStart, panPeak, panEnd], [0, 1, 0], {
        easing: VAIVEN,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      return { ...base, x: base.x + pan * 70 };
    }
    return base;
  }
  return zoom(RESERVA, DENTRO, anim(f, [T.entrar, 242], [0, 1], VAIVEN));
};
