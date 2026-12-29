import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Valija } from "../ilustraciones/Valija";
import { Titular } from "../Titular";
import { anim, C, REBOTE, SUAVE, T, VAIVEN, TR2, TR3 } from "../tema";
import { useTransicion } from "../useTransicion";

// Fondo azul noche que nace del botón "Buscar", título y valija
export const Placa3Reserva: React.FC = () => {
  const f = useCurrentFrame();
  const opacidad = useTransicion(TR2.entra, "entrada", TR2.easing) * useTransicion(TR3.sale, "salida", TR3.easing);
  const r = anim(f, [T.buscar, T.buscar + 20], [0, 2000], VAIVEN);
  const salto = f > T.lista ? Math.abs(Math.sin(((f - T.lista) / 13) * Math.PI)) * Math.max(0, 1 - (f - T.lista) / 26) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: C.noche, clipPath: `circle(${r}px at 1378px 982px)`, opacity: opacidad }}>
      <Titular nombre="Reserva" lineas={["Elige", "y reserva."]} entra={T.buscar + 18} sale={T.entrar - 2} color={C.blanco} tamano={190} style={{ left: 960, top: 190 }} />
      <div
        style={{
          position: "absolute", left: 1230, top: 690, transformOrigin: "50% 100%",
          translate: `0 ${anim(f, [140, 164], [480, 0], REBOTE) - salto * 90}px`,
          rotate: `${anim(f, [140, 170], [-16, 6], SUAVE) + salto * -9}deg`,
        }}
      >
        <Valija />
      </div>
    </AbsoluteFill>
  );
};
