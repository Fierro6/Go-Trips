import { AbsoluteFill } from "remotion";
import { Celular } from "./Celular";
import { Playa } from "./ilustraciones/Playa";
import { PantallaBusqueda } from "./placas/PantallaBusqueda";
import { Placa1Gancho } from "./placas/Placa1Gancho";
import { Placa2Busqueda } from "./placas/Placa2Busqueda";
import { PantallaReserva } from "./placas/PantallaReserva";
import { Placa3Reserva } from "./placas/Placa3Reserva";
import { Placa4Cierre } from "./placas/Placa4Cierre";
import { Sonido } from "./Sonido";
import { C } from "./tema";

export const Video: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.amarillo }}>
    <Placa2Busqueda />
    <Placa3Reserva />
    <Celular>
      <div style={{ position: "absolute", inset: "0 0 auto 0", height: 440 }}>
        <Playa />
      </div>
      <PantallaBusqueda />
      <PantallaReserva />
    </Celular>
    <Placa1Gancho />
    <Placa4Cierre />
    <Sonido />
  </AbsoluteFill>
);
