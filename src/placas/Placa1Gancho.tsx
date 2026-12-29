import { AbsoluteFill, useCurrentFrame } from "remotion";
import { camara } from "../camara";
import { Titular } from "../Titular";
import { anim, C, TR1 } from "../tema";
import { useTransicion } from "../useTransicion";

// Texto del gancho. Se achica junto con la cámara, como si estuviera pintado en el mar
export const Placa1Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const { s } = camara(f);
  const k = s / (1920 / 520);
  return (
    <AbsoluteFill
      style={{
        scale: String(k * anim(f, [0, 60], [1, 1.04], (t) => t)),
        transformOrigin: "1557px 500px",
        opacity: useTransicion(TR1.sale, "salida", TR1.easing),
      }}
    >
      <Titular
        nombre="Gancho"
        lineas={["Tu mente ya", "está de viaje."]}
        entra={4}
        color={C.amarillo}
        tamano={176}
        style={{ left: 0, right: 0, top: 336, textAlign: "center" }}
      />
    </AbsoluteFill>
  );
};
