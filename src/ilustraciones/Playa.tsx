import { useCurrentFrame } from "remotion";
import { C } from "../tema";
import { Avion } from "./Avion";

const W = 1920;
const H = 1625;

const orilla = (f: number, base: number, amp: number, fase: number) => {
  let d = "";
  for (let x = -40; x <= W + 40; x += 40) {
    const y =
      base +
      Math.sin(x / 260 + fase) * amp +
      Math.sin(x / 97 + fase * 2 + f / 26) * amp * 0.28 +
      Math.sin(f / 19 + fase) * 13;
    d += `${x === -40 ? "M" : "L"}${x} ${y.toFixed(1)} `;
  }
  return d;
};
const relleno = (d: string) => `${d} L${W + 40} ${H} L-40 ${H} Z`;

// Copa de palmera vista desde arriba
const Palmera: React.FC<{
  x: number; y: number; r: number; giro: number; color: string; luz?: string; opacity?: number;
}> = ({ x, y, r, giro, color, luz, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 100})`} opacity={opacity}>
    {new Array(9).fill(0).map((_, i) => {
      const a = i * 40 + giro * (1 + (i % 3) * 0.35) + (i % 2) * 9;
      const l = 0.84 + ((i * 37) % 10) / 45;
      return (
        <g key={i} transform={`rotate(${a}) scale(${l} 1)`}>
          <path
            d="M0 0 Q30 -26 62 -19 L58 -13 Q76 -13 100 6 Q78 4 66 8 L70 13 Q50 11 42 14 L44 18 Q20 16 0 0 Z"
            fill={color}
          />
          {luz ? <path d="M4 0 Q46 -10 92 4" stroke={luz} strokeWidth={2.4} fill="none" /> : null}
        </g>
      );
    })}
  </g>
);

const Sombrilla: React.FC<{ x: number; y: number; r: number; a: string; b: string; giro: number }> = ({ x, y, r, a, b, giro }) => (
  <g>
    <ellipse cx={x + r * 0.34} cy={y + r * 0.4} rx={r} ry={r} fill="#8a6234" opacity={0.28} />
    <g transform={`translate(${x} ${y}) rotate(${giro})`}>
      {new Array(8).fill(0).map((_, i) => {
        const p = (n: number) => {
          const t = (n * Math.PI) / 4;
          return `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`;
        };
        return <path key={i} d={`M0 0 L${p(i)} L${p(i + 1)} Z`} fill={i % 2 ? a : b} />;
      })}
      <circle r={r * 0.1} fill={C.noche} />
    </g>
  </g>
);

// Playa vista desde el aire, inspirada en la portada de la web
export const Playa: React.FC = () => {
  const f = useCurrentFrame();
  const ax = 120 + f * 21;
  const ay = 425 - f * 2.2;
  const viento = Math.sin(f / 17) * 3.5;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
      <defs>
        <linearGradient id="mar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#07506A" />
          <stop offset="0.45" stopColor="#0B7186" />
          <stop offset="0.62" stopColor="#1A99A0" />
          <stop offset="0.72" stopColor="#5FCBC1" />
        </linearGradient>
        <linearGradient id="arena" x1="0" y1="0.6" x2="0" y2="1">
          <stop offset="0" stopColor="#EBCB97" />
          <stop offset="1" stopColor="#F6E2BC" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#mar)" />
      {new Array(13).fill(0).map((_, i) => {
        const y = 110 + i * 78;
        const dx = Math.sin(f / 30 + i * 1.7) * 34;
        const x0 = ((i * 613) % 1500) - 60 + dx;
        const l = 220 + ((i * 131) % 260);
        return (
          <path
            key={i}
            d={`M${x0} ${y} q${l / 4} ${-20} ${l / 2} 0 t${l / 2} 0`}
            stroke="#fff"
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
            opacity={0.13 + 0.08 * Math.sin(f / 14 + i)}
          />
        );
      })}
      <Palmera x={1890} y={1010} r={400} giro={44 - viento} color="#053C4E" opacity={0.3} />
      {/* velero con su estela */}
      <g transform={`translate(${1660 - f * 1.1} ${800 - f * 0.35}) rotate(17)`}>
        <path d="M40 0 Q190 -46 330 -58 M40 0 Q190 46 330 58" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.35} fill="none" />
        <path d="M-74 0 Q-30 -30 46 -22 L46 22 Q-30 30 -74 0 Z" fill="#fff" />
        <path d="M-50 0 Q-20 -16 34 -12 L34 12 Q-20 16 -50 0 Z" fill="#D9A561" />
        <path d="M-40 -4 Q8 -62 40 -8 Z" fill={C.amarillo} />
      </g>
      <path d={relleno(orilla(f, 1010, 42, 0.4))} fill="#7FD9CC" opacity={0.75} />
      <path d={relleno(orilla(f, 1062, 40, 0.7))} fill="#fff" opacity={0.6} />
      <path d={relleno(orilla(f, 1088, 40, 0.9))} fill="#D9B27A" />
      <path d={relleno(orilla(f * 0.4, 1118, 40, 1.0))} fill="url(#arena)" />
      <Sombrilla x={560} y={1235} r={74} a={C.amarillo} b="#fff" giro={12} />
      <Sombrilla x={1150} y={1215} r={66} a={C.azul} b="#fff" giro={30} />
      <Sombrilla x={1370} y={1290} r={72} a={C.amarillo} b={C.noche} giro={4} />
      <rect x={668} y={1212} width={46} height={104} rx={10} fill="#fff" transform="rotate(14 690 1260)" />
      <rect x={676} y={1222} width={30} height={84} rx={6} fill={C.azul} transform="rotate(14 690 1260)" />
      {/* palmeras y sus sombras */}
      <Palmera x={70} y={380} r={430} giro={10 + viento} color="#053C4E" opacity={0.34} />
      <Palmera x={-10} y={1225} r={330} giro={-22 + viento} color="#166B4B" luz="#3FA873" />
      <Palmera x={1915} y={1260} r={300} giro={12 - viento} color="#1B7A52" luz="#4DB981" />
      {/* avión y su sombra sobre el agua */}
      <g transform={`translate(${ax + 60} ${ay + 130}) rotate(-8.5) scale(1)`} opacity={0.22}>
        <Avion sombra />
      </g>
      <g transform={`translate(${ax} ${ay}) rotate(-8.5) scale(1.25)`}>
        <Avion />
      </g>
    </svg>
  );
};
