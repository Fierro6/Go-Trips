import { C } from "../tema";

// Avión visto desde arriba, apunta hacia la derecha. Centro en 0,0
export const Avion: React.FC<{ sombra?: boolean; acento?: string; acento2?: string }> = ({ sombra, acento = C.amarillo, acento2 = "#E8C51F" }) => {
  const c = (color: string) => (sombra ? "#06323f" : color);
  return (
    <g strokeLinejoin="round">
      <path d="M22 -8 L-34 -104 Q-38 -111 -48 -110 L-58 -108 L-26 -8 Z" fill={c("#E9ECF4")} />
      <path d="M22 8 L-34 104 Q-38 111 -48 110 L-58 108 L-26 8 Z" fill={c("#D3D8E6")} />
      <path d="M-40 -82 L-34 -104 Q-38 -111 -48 -110 L-58 -108 L-50 -82 Z" fill={c(acento)} transform="translate(0,0)" />
      <path d="M-40 82 L-34 104 Q-38 111 -48 110 L-58 108 L-50 82 Z" fill={c(acento)} />
      <rect x={-14} y={-54} width={34} height={15} rx={7} fill={c(C.noche)} />
      <rect x={-14} y={39} width={34} height={15} rx={7} fill={c(C.noche)} />
      <path d="M-82 -5 L-108 -40 L-122 -40 L-112 -4 Z" fill={c(acento)} />
      <path d="M-82 5 L-108 40 L-122 40 L-112 4 Z" fill={c(acento2)} />
      <path d="M-118 0 Q-112 -13 -84 -15 L62 -17 Q104 -14 112 0 Q104 14 62 17 L-84 15 Q-112 13 -118 0 Z" fill={c("#FFFFFF")} />
      <path d="M-118 0 Q-112 13 -84 15 L62 17 Q104 14 112 0 Z" fill={c("#E3E7F1")} />
      <path d="M84 -11 Q96 -8 100 0 Q96 8 84 11 Q88 0 84 -11 Z" fill={c(C.noche)} />
      <path d="M-120 -3 L-70 -2 L-70 2 L-120 3 Z" fill={c(acento)} />
    </g>
  );
};
