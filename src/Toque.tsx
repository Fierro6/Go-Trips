import { useCurrentFrame } from "remotion";
import { anim, C } from "./tema";

// Dedo: un punto que se acerca, presiona y suelta una onda
export const Toque: React.FC<{ en: number; x: number; y: number; claro?: boolean }> = ({ en, x, y, claro }) => {
  const f = useCurrentFrame();
  if (f < en - 12 || f > en + 18) return null;
  const color = claro ? C.amarillo : C.noche;
  const onda = anim(f, [en, en + 16], [0, 1]);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      <div style={{ position: "absolute", left: -56, top: -56, width: 112, height: 112, borderRadius: 999, border: `5px solid ${color}`, scale: String(0.4 + onda * 0.9), opacity: f < en ? 0 : (1 - onda) * 0.9 }} />
      <div
        style={{
          position: "absolute", left: -27, top: -27, width: 54, height: 54, borderRadius: 999,
          background: "rgba(253,219,50,.92)", border: `4px solid ${C.noche}`, boxShadow: "0 8px 18px rgba(12,14,28,.3)",
          scale: String(anim(f, [en - 5, en], [1.15, 0.78]) + anim(f, [en, en + 8], [0, 0.3])),
          translate: `${anim(f, [en - 12, en - 2], [46, 0])}px ${anim(f, [en - 12, en - 2], [70, 0])}px`,
          opacity: anim(f, [en - 12, en - 7], [0, 1]) * anim(f, [en + 6, en + 13], [1, 0]),
        }}
      />
    </div>
  );
};
