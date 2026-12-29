import { useCurrentFrame } from "remotion";
import { C } from "../tema";

const Marco: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 480 360" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
    {children}
  </svg>
);

// Palmera de perfil: tronco curvo y hojas que se mecen
const PalmeraPerfil: React.FC<{ x: number; y: number; k: number; inclina?: number; hoja?: string }> = ({ x, y, k, inclina = 1, hoja = "#1B7A52" }) => {
  const f = useCurrentFrame();
  const v = Math.sin(f / 16 + x) * 2.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * inclina} ${k})`}>
      <path d="M-7 0 Q-4 -80 24 -150 L32 -148 Q10 -80 8 0 Z" fill="#8A5A36" />
      <g transform={`translate(28 -150) rotate(${v})`}>
        {[-168, -135, -95, -50, -14, 18, 200].map((a, i) => (
          <path key={a} transform={`rotate(${a})`} d="M0 0 Q36 -26 82 8 Q44 -4 0 7 Z" fill={i % 2 ? hoja : "#2F9A69"} />
        ))}
        <circle cx={-2} cy={8} r={6} fill="#6B4326" />
        <circle cx={8} cy={9} r={6} fill="#7C5130" />
      </g>
    </g>
  );
};

const Nube: React.FC<{ x: number; y: number; k?: number; c?: string }> = ({ x, y, k = 1, c = "#fff" }) => {
  const f = useCurrentFrame();
  return (
    <path transform={`translate(${x + f * 0.12} ${y}) scale(${k})`} d="M0 24 Q0 8 18 10 Q26 -8 46 2 Q62 -4 68 10 Q84 10 84 24 Z" fill={c} opacity={0.9} />
  );
};

const olas = (f: number, y: number, n: number) =>
  new Array(n).fill(0).map((_, i) => (
    <path key={i} d={`M${((i * 137) % 440) + Math.sin(f / 15 + i) * 6} ${y + i * 11} q12 -5 24 0 t24 0`} stroke="#fff" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.45} />
  ));

export const HotelMar: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Marco>
      <defs>
        <linearGradient id="cieloHotel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF9F6B" />
          <stop offset="1" stopColor="#FFE3A3" />
        </linearGradient>
      </defs>
      <rect width={480} height={360} fill="url(#cieloHotel)" />
      <circle cx={112} cy={150} r={44} fill="#FFF3C4" />
      <Nube x={180} y={40} k={0.8} c="#FFE9CF" />
      <Nube x={20} y={74} k={0.6} c="#FFE9CF" />
      <rect y={196} width={480} height={100} fill="#16899A" />
      <rect x={76} y={196} width={72} height={84} fill="#FFE3A3" opacity={0.3} />
      {olas(f, 212, 7)}
      <g>
        <rect x={236} y={78} width={156} height={196} rx={8} fill="#fff" />
        <rect x={352} y={78} width={40} height={196} fill="#E4E8F2" />
        <rect x={226} y={70} width={176} height={14} rx={6} fill={C.noche} />
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2].map((c) => (
            <g key={`${r}${c}`}>
              <rect x={250 + c * 45} y={98 + r * 40} width={30} height={24} rx={4} fill={(r * 3 + c) % 4 === 1 ? C.amarillo : "#2C6E9B"} />
              <rect x={246 + c * 45} y={118 + r * 40} width={38} height={6} rx={2} fill={C.noche} />
            </g>
          )),
        )}
      </g>
      <path d="M0 296 Q130 262 250 272 T480 264 V360 H0 Z" fill="#EBCB97" />
      <path d="M170 306 Q250 286 350 296 Q404 306 366 326 Q280 344 190 332 Q146 320 170 306 Z" fill="#fff" />
      <path d="M180 308 Q252 292 346 301 Q388 308 356 322 Q280 336 196 326 Q160 318 180 308 Z" fill="#4FC3D0" />
      <path d="M220 312 q12 -5 24 0 t24 0 M280 320 q10 -4 20 0 t20 0" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" fill="none" opacity={0.8} />
      <PalmeraPerfil x={186} y={304} k={1.12} inclina={-1} />
      <PalmeraPerfil x={420} y={312} k={0.94} />
    </Marco>
  );
};

export const CasaColonial: React.FC = () => {
  const casas: [number, number, number, string, string][] = [
    [-10, 130, 176, "#E9785A", "#C95A3F"],
    [120, 172, 218, "#F7C948", "#D9A92B"],
    [292, 200, 190, "#3F8FB5", "#2D7397"],
  ];
  return (
    <Marco>
      <rect width={480} height={360} fill="#A9DCF0" />
      <Nube x={300} y={38} />
      <Nube x={30} y={56} k={0.8} />
      <path d="M380 130 q0 -44 22 -52 q22 8 22 52 Z" fill="#E9785A" />
      <rect x={382} y={128} width={40} height={60} fill="#FBE7C5" />
      <path d="M402 78 v-18 M395 66 h14" stroke={C.noche} strokeWidth={3.5} />
      {casas.map(([x, w, h, c, s]) => (
        <g key={x}>
          <rect x={x} y={318 - h} width={w} height={h} fill={c} />
          <rect x={x} y={318 - 18} width={w} height={18} fill={s} />
          <path d={`M${x - 8} ${318 - h} h${w + 16} l-10 -20 h${-(w - 4)} Z`} fill="#A5532F" />
          {[0.27, 0.73].map((p) => (
            <g key={p}>
              <path d={`M${x + w * p - 17} ${318 - h + 78} v-38 q17 -18 34 0 v38 Z`} fill={C.noche} />
              <path d={`M${x + w * p} ${318 - h + 78} v-46`} stroke={c} strokeWidth={3} />
              <rect x={x + w * p - 25} y={318 - h + 78} width={50} height={7} rx={2} fill="#fff" />
              <path d={`M${x + w * p - 23} ${318 - h + 66} h46 M${x + w * p - 22} ${318 - h + 66} v12 M${x + w * p - 8} ${318 - h + 66} v12 M${x + w * p + 8} ${318 - h + 66} v12 M${x + w * p + 22} ${318 - h + 66} v12`} stroke="#fff" strokeWidth={3} />
            </g>
          ))}
          <path d={`M${x + w / 2 - 22} 318 v-62 q22 -24 44 0 v62 Z`} fill="#6B3F22" />
          <path d={`M${x + w / 2} 318 v-74`} stroke={s} strokeWidth={3} />
        </g>
      ))}
      {[[128, 152], [146, 162], [166, 154], [186, 166], [206, 156], [226, 163], [136, 174], [176, 178]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y - 24} r={13 + (i % 3) * 2} fill={i % 2 ? "#E63E8C" : "#F56BAA"} />
      ))}
      <rect y={318} width={480} height={42} fill="#D8CBB8" />
      <path d="M0 338 H480 M60 318 L40 360 M160 318 L150 360 M260 318 L264 360 M360 318 L376 360" stroke="#BBAA92" strokeWidth={2.5} />
    </Marco>
  );
};

export const CabanaIsla: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Marco>
      <rect width={480} height={360} fill="#BDE7F2" />
      <circle cx={386} cy={70} r={32} fill={C.amarillo} />
      <Nube x={60} y={50} />
      <path d="M0 176 Q60 130 130 160 Q170 144 210 176 Z" fill="#4DA07C" />
      <rect y={172} width={480} height={190} fill="#2FB3B8" />
      <path d="M0 250 Q240 226 480 254 V360 H0 Z" fill="#62D0C6" />
      {olas(f, 190, 5)}
      <path d="M250 262 v44 M290 262 v50 M346 262 v50 M390 262 v44" stroke="#7C5130" strokeWidth={8} strokeLinecap="round" />
      <path d="M20 300 L236 262 H410 V276 H244 L24 318 Z" fill="#A87449" />
      <path d="M60 310 v24 M130 298 v26" stroke="#7C5130" strokeWidth={7} strokeLinecap="round" />
      <rect x={262} y={188} width={120} height={76} fill="#F3DFB8" />
      <path d="M262 206 h120 M262 224 h120 M262 244 h120" stroke="#DCC291" strokeWidth={2.5} />
      <rect x={278} y={206} width={32} height={58} rx={3} fill="#7C5130" />
      <rect x={328} y={208} width={38} height={28} rx={3} fill="#fff" />
      <rect x={333} y={213} width={28} height={18} fill="#2C6E9B" />
      <path d="M232 196 Q290 168 320 104 Q352 168 412 196 Q322 182 232 196 Z" fill="#C98F3D" />
      <path d="M320 104 Q300 160 270 188 M320 104 Q322 150 322 184 M320 104 Q344 158 376 188" stroke="#A6712A" strokeWidth={3} fill="none" />
      <PalmeraPerfil x={96} y={196} k={0.62} />
      <PalmeraPerfil x={60} y={190} k={0.5} inclina={-1} />
      <g transform={`translate(${150 + Math.sin(f / 20) * 6} ${244 + Math.sin(f / 11) * 2})`}>
        <path d="M-36 0 Q0 16 40 -4 Q26 20 -20 16 Z" fill={C.noche} />
        <path d="M-30 1 Q0 14 34 -1" stroke={C.amarillo} strokeWidth={3} fill="none" />
      </g>
    </Marco>
  );
};

export const Montana: React.FC = () => (
  <Marco>
    <rect width={480} height={360} fill="#C8DFF9" />
    <circle cx={100} cy={84} r={34} fill={C.amarillo} />
    <Nube x={300} y={60} />
    <Nube x={150} y={110} k={0.7} />
    <path d="M-40 280 L130 110 L250 240 L340 84 L540 290 Z" fill="#5B7FB5" />
    <path d="M340 84 L392 138 L366 134 L350 152 L330 132 L305 146 Z M130 110 L164 147 L142 144 L128 158 L112 142 L94 146 Z" fill="#fff" />
    <path d="M340 84 L540 290 H380 Z M130 110 L250 240 L230 280 H170 Z" fill={C.noche} opacity={0.14} />
    <path d="M0 262 Q120 214 260 250 T480 232 V360 H0 Z" fill="#2F7D5B" />
    <path d="M110 360 Q170 300 260 296 Q380 290 480 320 V360 Z" fill="#4FC3D0" />
    {[30, 66, 104, 400, 438, 360].map((x, i) => (
      <g key={x} transform={`translate(${x} ${300 + (i % 2) * 14}) scale(${0.9 + (i % 3) * 0.15})`}>
        <rect x={-4} y={-6} width={8} height={16} fill="#6B4326" />
        <path d="M0 -76 L20 -38 H-20 Z M0 -54 L26 -4 H-26 Z" fill="#17553C" />
      </g>
    ))}
  </Marco>
);
