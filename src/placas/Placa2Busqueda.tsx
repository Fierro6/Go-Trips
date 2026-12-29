import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Avion } from "../ilustraciones/Avion";
import { Titular } from "../Titular";
import { anim, C, T, TR1, TR2 } from "../tema";
import { useTransicion } from "../useTransicion";

// Curva de vuelo: sale por la izquierda, pasa bajo el texto y llega al celular
const P = [[-160, 1010], [300, 1130], [780, 960], [1200, 640]];
const punto = (t: number, e: 0 | 1) =>
  (1 - t) ** 3 * P[0][e] + 3 * (1 - t) ** 2 * t * P[1][e] + 3 * (1 - t) * t * t * P[2][e] + t ** 3 * P[3][e];

// Fondo de la placa 2: título y avión que vuela hacia el celular (va detrás del celular)
export const Placa2Busqueda: React.FC = () => {
  const f = useCurrentFrame();
  const opacidad = useTransicion(TR1.entra, "entrada", TR1.easing) * useTransicion(TR2.sale, "salida", TR2.easing);
  const t = anim(f, [72, 126], [0, 1], (n) => n);
  const ang = (Math.atan2(punto(t + 0.01, 1) - punto(t - 0.01, 1), punto(t + 0.01, 0) - punto(t - 0.01, 0)) * 180) / Math.PI;
  let d = "";
  for (let i = 0; i <= 60; i++) {
    const q = Math.max(0, t - 0.07) * (i / 60);
    d += `${i ? "L" : "M"}${punto(q, 0).toFixed(1)} ${punto(q, 1).toFixed(1)} `;
  }
  return (
    <AbsoluteFill style={{ opacity: opacidad }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <path d={d} stroke={C.noche} strokeWidth={6} strokeLinecap="round" strokeDasharray="4 22" fill="none" opacity={anim(f, [T.buscar, T.buscar + 8], [0.75, 0])} />
        <g transform={`translate(${punto(t, 0)} ${punto(t, 1)}) rotate(${ang}) scale(.95)`}>
          <g transform="translate(-14 26)" opacity={0.14}><Avion sombra /></g>
          <Avion acento={C.azul} acento2="#0D4EAF" />
        </g>
      </svg>
      <Titular nombre="Pregunta" lineas={["Dinos", "a dónde."]} entra={66} sale={T.buscar - 2} color={C.noche} tamano={196} style={{ left: 140, top: 300 }} />
    </AbsoluteFill>
  );
};
