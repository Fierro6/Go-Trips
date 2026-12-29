import { useCurrentFrame, interpolate } from "remotion";
import { SUAVE } from "./tema";

export type DireccionTransicion = "entrada" | "salida";

// Opacidad de una placa durante una transición de frames [a, b].
// "entrada": 0 -> 1 ; "salida": 1 -> 0. Ambas clampean fuera del rango.
export const useTransicion = (
  [a, b]: [number, number],
  direccion: DireccionTransicion,
  easing: (n: number) => number = SUAVE,
): number => {
  const f = useCurrentFrame();
  const [from, to] = direccion === "salida" ? [1, 0] : [0, 1];
  return interpolate(f, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
};
