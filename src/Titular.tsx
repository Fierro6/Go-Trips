import { useCurrentFrame, Interactive } from "remotion";
import { anim, FUENTE, VAIVEN } from "./tema";

// Título que entra palabra por palabra desde abajo y sale hacia arriba
export const Titular: React.FC<{
  nombre: string;
  lineas: string[];
  entra: number;
  sale?: number;
  color: string;
  tamano: number;
  style?: React.CSSProperties;
}> = ({ nombre, lineas, entra, sale, color, tamano, style }) => {
  const f = useCurrentFrame();
  let n = 0;
  return (
    <Interactive.Div
      name={nombre}
      style={{
        position: "absolute", fontFamily: FUENTE, fontWeight: 800, fontSize: tamano,
        lineHeight: 1.08, letterSpacing: "-0.035em", color, whiteSpace: "nowrap", ...style,
      }}
    >
      {lineas.map((l) => (
        <div key={l}>
          {l.split(" ").map((p, j) => {
            const i = n++;
            const y =
              anim(f, [entra + i * 2.5, entra + i * 2.5 + 16], [130, 0]) +
              (sale ? anim(f, [sale + i * 1.5, sale + i * 1.5 + 10], [0, -130], VAIVEN) : 0);
            return (
              <span key={p + j} style={{ display: "inline-block", clipPath: "inset(-0.12em -0.1em -0.2em -0.1em)" }}>
                <span style={{ display: "inline-block", translate: `0 ${y}%` }}>{p}</span>
                {j < l.split(" ").length - 1 ? <span>&nbsp;</span> : null}
              </span>
            );
          })}
        </div>
      ))}
    </Interactive.Div>
  );
};
