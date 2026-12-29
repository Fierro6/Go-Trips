import { useCurrentFrame } from "remotion";
import { camara, PANT } from "./camara";
import { C } from "./tema";

// Marco del celular. La cámara decide su tamaño y posición
export const Celular: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const { s, x, y } = camara(f);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: PANT.w, height: PANT.h, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${s})` }}>
      <div style={{ position: "absolute", inset: -15, borderRadius: 77, background: "#0C0E1C", boxShadow: "0 0 0 3px #59618C, 0 34px 70px rgba(12,14,28,.32), 0 10px 22px rgba(12,14,28,.2)" }} />
      <div style={{ position: "absolute", right: -19, top: 230, width: 5, height: 92, borderRadius: 4, background: "#59618C" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 62, overflow: "hidden", background: C.blanco }}>{children}</div>
    </div>
  );
};
