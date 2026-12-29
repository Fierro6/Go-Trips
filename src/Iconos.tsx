import { C } from "./tema";

const TRAZOS = {
  pin: "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21ZM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  fecha: "M5 5.500h14v14H5ZM5 10h14M8.500 3v4M15.500 3v4",
  persona: "M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400ZM5 20c.4-4 3-6 7-6s6.600 2 7 6Z",
  corazon: "M12 20S4 15 4 9.300A4.200 4.200 0 0 1 12 7.400 4.200 4.200 0 0 1 20 9.300C20 15 12 20 12 20Z",
  volver: "M19 12H5M11 6l-6 6 6 6",
  piscina: "M3 18c2 0 2-1.500 4.500-1.500S10 18 12 18s2-1.500 4.500-1.500S19 18 21 18M8 13V6a2 2 0 0 1 3.500-1.300M15 13V6a2 2 0 0 1 3.500-1.300M8 9.500h7",
  wifi: "M4 10a12 12 0 0 1 16 0M7 13.500a7.500 7.500 0 0 1 10 0M10 17a3 3 0 0 1 4 0",
  playa: "M4 20h16M12 20 10.500 8M3.500 11.500A8 8 0 0 1 18 7.500Z",
  cama: "M3.500 19v-13M3.500 16h17v3M20.500 16v-2.500a3 3 0 0 0-3-3H10V16M6.700 12.500h.1",
  avion: "M3 13.500 21 6l-5 13-4-5.500ZM12 13.500 21 6",
  auto: "M4 16v-3.500l2-5.500h12l2 5.500V16ZM4 12.500h16M6 16v2.500M18 16v2.500",
};
export type NombreIcono = keyof typeof TRAZOS;

export const Icono: React.FC<{ n: NombreIcono; t?: number; color?: string; relleno?: string; grosor?: number }> = ({
  n, t = 30, color = C.noche, relleno = "none", grosor = 2,
}) => (
  <svg width={t} height={t} viewBox="0 0 24 24" fill={relleno} stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: "block" }}>
    <path d={TRAZOS[n]} />
  </svg>
);
