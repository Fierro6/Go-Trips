import { Audio } from "@remotion/media";
import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { T } from "./tema";

const s = (n: string) => staticFile(`audio/${n}.wav`);

// La música baja un poco cuando suenan los efectos importantes
const Musica: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Audio
      name="Música"
      src={s("musica")}
      volume={interpolate(
        f,
        [0, 54, 60, 72, 84, 116, 120, 128, 134, 198, 202, 212, 218, 236, 240, 300],
        [0.6, 0.6, 0.45, 0.45, 0.52, 0.52, 0.42, 0.42, 0.54, 0.54, 0.4, 0.42, 0.54, 0.48, 0.52, 0.58],
      )}
    />
  );
};

// Cada efecto arranca en el mismo cuadro que su animación (tiempos en tema.ts)
export const Sonido: React.FC = () => (
  <>
    <Musica />
    <Audio name="Cámara se aleja" src={s("barrido-alejar")} from={T.alejar} volume={0.5} />
    <Audio name="Toque campo" src={s("toque")} from={T.tocarCampo} volume={0.75} />
    {"Cartagena".split("").map((_, i) => (
      <Audio key={i} name={`Tecla ${i + 1}`} src={s(`tecla-${(i % 3) + 1}`)} from={Math.ceil(T.escribir + i * 2.5)} volume={0.62} />
    ))}
    <Audio name="Toque Buscar" src={s("toque")} from={T.buscar} volume={0.85} />
    <Audio name="Cambio de fondo" src={s("barrido-fondo")} from={T.buscar + 1} volume={0.45} />
    <Audio name="Tarjeta 1" src={s("tarjeta-1")} from={T.tarjetas + 2} volume={0.5} />
    <Audio name="Tarjeta 2" src={s("tarjeta-2")} from={T.tarjetas + 7} volume={0.5} />
    <Audio name="Tarjeta 3" src={s("tarjeta-3")} from={T.tarjetas + 12} volume={0.5} />
    <Audio name="Toque tarjeta" src={s("toque")} from={T.tocarTarjeta} volume={0.8} />
    <Audio name="Abre hotel" src={s("barrido-tarjeta")} from={T.tocarTarjeta + 2} volume={0.34} />
    <Audio name="Toque Reservar" src={s("toque")} from={T.reservar} volume={0.85} />
    <Audio name="Reserva lista" src={s("reserva-lista")} from={T.lista} volume={0.55} />
    <Audio name="Entra al celular" src={s("barrido-entrar")} from={T.entrar} volume={0.48} />
    <Audio name="Cierre logo" src={s("cierre")} from={T.logo} volume={0.4} />
    <Audio name="Botón final" src={s("tarjeta-4")} from={T.boton} volume={0.42} />
    <Audio name="Toque final" src={s("toque")} from={271} volume={0.6} />
  </>
);
