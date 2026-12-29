import { C } from "../tema";

// Valija amarilla con calcomanías, guiño a la que usa la web
export const Valija: React.FC = () => (
  <svg width={400} height={560} viewBox="0 0 400 560" style={{ display: "block", overflow: "visible" }}>
    <path d="M136 130 V28 Q136 10 154 10 H246 Q264 10 264 28 V130" stroke="#C9CEDD" strokeWidth={14} fill="none" />
    <rect x={128} y={4} width={144} height={26} rx={13} fill="#59618C" />
    <rect x={60} y={520} width={46} height={40} rx={16} fill="#0C0E1C" />
    <rect x={294} y={520} width={46} height={40} rx={16} fill="#0C0E1C" />
    <rect x={20} y={110} width={360} height={424} rx={56} fill={C.amarillo} />
    <path d="M324 110 Q380 110 380 166 V478 Q380 534 324 534 H300 Q340 520 340 470 V166 Q340 120 300 110 Z" fill="#E3BE16" />
    {[190, 250, 310, 370, 430].map((y) => (
      <rect key={y} x={46} y={y} width={276} height={9} rx={4.500} fill="#E3BE16" />
    ))}
    <rect x={142} y={98} width={116} height={26} rx={13} fill="#59618C" />
    <g transform="translate(112 300) rotate(-10)">
      <circle r={50} fill="#BEECC6" />
      <circle r={36} fill="none" stroke="#105D4A" strokeWidth={5} />
      <path d="M-36 0 H36 M0 -36 Q-24 0 0 36 M0 -36 Q24 0 0 36" stroke="#105D4A" strokeWidth={5} fill="none" />
    </g>
    <g transform="translate(246 226) rotate(9)">
      <rect x={-50} y={-36} width={100} height={72} rx={14} fill={C.azul} />
      <path d="M-34 20 Q-10 -26 6 2 Q18 -14 34 20 Z" fill="#fff" />
      <circle cx={26} cy={-16} r={8} fill={C.amarillo} />
    </g>
    <g transform="translate(242 408) rotate(-7)">
      <circle r={44} fill="#FF9F6B" />
      <path d="M-30 12 q8 -8 15 0 t15 0 t15 0 t15 0 M-24 25 q8 -8 15 0 t15 0 t15 0" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" />
      <circle cx={0} cy={-12} r={13} fill="#FFF3C4" />
    </g>
  </svg>
);
