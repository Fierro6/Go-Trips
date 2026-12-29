import { loadFont } from "@remotion/google-fonts/Figtree";
import { Easing, interpolate } from "remotion";

// Figtree: alternativa libre a "Centra No2" (la fuente privada de Expedia)
export const { fontFamily: FUENTE } = loadFont("normal", {
  weights: ["500", "600", "700", "800"],
  subsets: ["latin"],
});

// Colores leídos del CSS de expedia.com/es
export const C = {
  noche: "#191E3B",
  amarillo: "#FDDB32",
  blanco: "#FFFFFF",
  crema: "#F5F4F2",
  azul: "#1668E3",
  gris: "#766E7F",
  linea: "#DFE0E4",
  verde: "#227950",
  menta: "#BEECC6",
};

// Cuadros clave (30 fps, 120 pulsos por minuto => 1 pulso = 15 cuadros)
export const T = {
  alejar: 54, // la cámara sale de la playa y aparece el celular
  tocarCampo: 83,
  escribir: 87, // primera letra
  buscar: 120, // toque en "Buscar" (pulso 8)
  tarjetas: 131, // primera tarjeta
  tocarTarjeta: 165, // pulso 11
  reservar: 195, // pulso 13
  lista: 202, // aparece el tilde
  entrar: 218, // la cámara entra al celular
  logo: 240, // pulso 16: acorde final
  lema: 246,
  boton: 255,
};

export const SUAVE = Easing.bezier(0.16, 1, 0.3, 1);
export const VAIVEN = Easing.bezier(0.65, 0, 0.2, 1);
export const REBOTE = Easing.bezier(0.34, 1.5, 0.5, 1);

// Transiciones entre placas (30 fps): 10 frames de duracion, 4 frames de solapamiento entre la que sale y la que entra
export const TR1 = { sale: [50, 60] as [number, number], entra: [56, 66] as [number, number], easing: SUAVE }; // Gancho -> Busqueda
export const TR2 = { sale: [155, 165] as [number, number], entra: [161, 171] as [number, number], easing: VAIVEN }; // Busqueda -> Reserva
export const TR3 = { sale: [208, 218] as [number, number], entra: [214, 224] as [number, number], easing: REBOTE }; // Reserva -> Cierre

export const anim = (
  f: number,
  [a, b]: [number, number],
  [x, y]: [number, number],
  easing: (n: number) => number = SUAVE,
) =>
  interpolate(f, [a, b], [x, y], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
