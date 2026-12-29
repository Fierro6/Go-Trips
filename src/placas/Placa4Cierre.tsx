import { AbsoluteFill, Img, Interactive, staticFile, useCurrentFrame } from "remotion";
import { camara } from "../camara";
import { CabanaIsla, CasaColonial, HotelMar, Montana } from "../ilustraciones/Destinos";
import { Titular } from "../Titular";
import { Toque } from "../Toque";
import { anim, C, FUENTE, REBOTE, T, VAIVEN, TR3 } from "../tema";
import { useTransicion } from "../useTransicion";

// Logo oficial: el SVG mide 211x47 y su símbolo ocupa los primeros 37,76
const ANCHO = 640;
const U = ANCHO / 211;
const LADO = 37.76 * U;
const LOGO = { x: (1920 - ANCHO) / 2, y: 216 };
const CENTRO = { x: LOGO.x + 18.88 * U, y: LOGO.y + 23.59 * U };

const Postal: React.FC<{ i: number; x: number; y: number; giro: number; children: React.ReactNode }> = ({ i, x, y, giro, children }) => {
  const f = useCurrentFrame();
  const en = 232 + i * 3;
  const p = 1 - anim(f, [en, en + 24], [0, 1]);
  const dx = x < 960 ? -1 : 1;
  const dy = y < 400 ? -1 : 1;
  const deriva = Math.max(0, f - en) * 0.16;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: 370, height: 290, borderRadius: 48, overflow: "hidden",
        boxShadow: "0 16px 44px rgba(12,14,28,.16)",
        translate: `${dx * (p * 520 + 14 - deriva)}px ${dy * (p * 260 + 8 - deriva * 0.6)}px`,
        rotate: `${giro + p * dx * 26}deg`,
      }}
    >
      {children}
    </div>
  );
};

// Tilde de la reserva que se transforma en el símbolo, y cierre de marca
export const Placa4Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const opacidad = useTransicion(TR3.entra, "entrada", TR3.easing);
  const cam = camara(f);
  const viaje = anim(f, [T.entrar + 4, T.logo], [0, 1], VAIVEN);
  const x = (cam.x + 260 * cam.s) * (1 - viaje) + 960 * viaje;
  const y = (cam.y + 420 * cam.s) * (1 - viaje) + CENTRO.y * viaje;
  const lado = LADO * (1 + 0.4 * (1 - viaje)) * anim(f, [T.lista, T.lista + 12], [0, 1], REBOTE);
  const cambio = anim(f, [T.logo - 6, T.logo - 2], [0, 1], (n) => n);
  const tilde = anim(f, [T.logo - 11, T.logo - 6], [1, 0], VAIVEN);
  const abre = anim(f, [T.logo - 2, T.logo + 13], [0, 1], VAIVEN);
  const trazo = anim(f, [T.lista + 4, T.lista + 13], [34, 0]);
  return (
    <AbsoluteFill style={{ fontFamily: FUENTE, opacity: opacidad }}>
      <Postal i={0} x={72} y={84} giro={-7}><CasaColonial /></Postal>
      <Postal i={1} x={1478} y={84} giro={6}><HotelMar /></Postal>
      <Postal i={2} x={72} y={706} giro={5}><Montana /></Postal>
      <Postal i={3} x={1478} y={706} giro={-6}><CabanaIsla /></Postal>

      {f < T.logo ? (
        <div style={{ position: "absolute", left: x - lado / 2, top: y - lado / 2, width: lado, height: lado, borderRadius: lado * 0.2055, background: C.amarillo, display: "grid", placeItems: "center", opacity: f > T.logo - 2 ? 0 : 1 }}>
          <svg width="66%" height="66%" viewBox="0 0 24 24" fill="none" stroke={C.noche} strokeWidth={3.600} strokeLinecap="round" strokeLinejoin="round" style={{ scale: String(tilde), opacity: tilde > 0.02 ? 1 : 0 }}>
            <path d="M4.500 12.800 10 18.200 19.800 6.800" strokeDasharray={34} strokeDashoffset={trazo} />
          </svg>
        </div>
      ) : null}
      <Interactive.Div
        name="Logo Expedia"
        style={{ position: "absolute", left: LOGO.x, top: LOGO.y, width: ANCHO, height: 47 * U, opacity: cambio, translate: `${(x - CENTRO.x) * (1 - abre)}px ${y - CENTRO.y}px`, clipPath: `inset(0 ${(1 - abre) * (100 - (38.2 / 211) * 100)}% 0 0)` }}
      >
        <Img src={staticFile("marca/logo-expedia.svg")} style={{ width: ANCHO, height: 47 * U, display: "block" }} />
      </Interactive.Div>

      <Titular nombre="Lema" lineas={["Solo faltas tú."]} entra={T.lema} color={C.noche} tamano={156} style={{ left: 0, right: 0, top: 432, textAlign: "center" }} />
      <Interactive.Div
        name="Llamado a la acción"
        style={{
          position: "absolute", left: 960 - 270, top: 682, width: 540, height: 124, borderRadius: 62, background: C.noche, color: C.blanco,
          fontSize: 54, fontWeight: 700, letterSpacing: "-0.015em", display: "grid", placeItems: "center",
          opacity: anim(f, [T.boton, T.boton + 5], [0, 1]),
          scale: String(anim(f, [T.boton, T.boton + 14], [0.6, 1], REBOTE) + anim(f, [267, 271], [0, -0.05]) + anim(f, [271, 281], [0, 0.05], REBOTE)),
        }}
      >
        Descarga la app
      </Interactive.Div>
      <Toque en={271} x={1120} y={806} claro />
    </AbsoluteFill>
  );
};
