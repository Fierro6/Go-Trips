import { useCurrentFrame } from "remotion";
import { Icono, NombreIcono } from "../Iconos";
import { CabanaIsla, CasaColonial, HotelMar } from "../ilustraciones/Destinos";
import { Toque } from "../Toque";
import { anim, C, FUENTE, REBOTE, T, VAIVEN } from "../tema";

const Corazon: React.FC<{ lleno?: number }> = ({ lleno = 0 }) => (
  <div style={{ position: "absolute", right: 16, top: 16, width: 52, height: 52, borderRadius: 26, background: C.blanco, display: "grid", placeItems: "center", scale: String(1 + lleno * 0.25) }}>
    <Icono n="corazon" t={30} />
  </div>
);

const Datos: React.FC<{ titulo: string; lugar: string }> = ({ titulo, lugar }) => (
  <div style={{ padding: "14px 22px 0" }}>
    <div style={{ fontSize: 31, fontWeight: 700, letterSpacing: "-0.02em", color: C.noche, lineHeight: 1.2 }}>{titulo}</div>
    <div style={{ fontSize: 24, fontWeight: 500, color: "#5F5868", lineHeight: 1.35 }}>{lugar}</div>
  </div>
);

const Tarjeta: React.FC<{ i: number; titulo: string; lugar: string; children: React.ReactNode }> = ({ i, titulo, lugar, children }) => {
  const f = useCurrentFrame();
  const en = T.tarjetas + i * 5;
  return (
    <div
      style={{
        position: "absolute", left: 20, width: 480, top: 158 + i * 318, height: 300, borderRadius: 34, background: C.crema, overflow: "hidden",
        translate: `0 ${anim(f, [en, en + 20], [260, 0])}px`, opacity: anim(f, [en, en + 8], [0, 1]), scale: String(anim(f, [en, en + 20], [0.92, 1], REBOTE)),
      }}
    >
      <div style={{ position: "absolute", inset: "8px 8px auto 8px", height: 186, borderRadius: 27, overflow: "hidden" }}>{children}</div>
      <Corazon />
      <div style={{ position: "absolute", top: 194, left: 0, right: 0 }}><Datos titulo={titulo} lugar={lugar} /></div>
    </div>
  );
};

// Resultados, detalle del hotel elegido y confirmación
export const PantallaReserva: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.buscar) return null;
  const abre = anim(f, [T.tocarTarjeta + 2, T.tocarTarjeta + 18], [0, 1], VAIVEN);
  const mix = (a: number, b: number) => a + (b - a) * abre;
  const en = T.tarjetas;
  const presCard = anim(f, [T.tocarTarjeta - 4, T.tocarTarjeta], [1, 0.96]) + anim(f, [T.tocarTarjeta, T.tocarTarjeta + 6], [0, 0.04]);
  const presBtn = anim(f, [T.reservar - 4, T.reservar], [1, 0.94]) + anim(f, [T.reservar, T.reservar + 7], [0, 0.06], REBOTE);
  const ok = anim(f, [T.reservar + 2, T.reservar + 16], [0, 1500], VAIVEN);
  const extras: [NombreIcono, string][] = [["playa", "Playa"], ["piscina", "Piscina"], ["wifi", "Wifi"]];
  const fuera = anim(f, [T.entrar, T.entrar + 7], [1, 0]);
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: FUENTE, background: C.blanco, translate: `${anim(f, [T.buscar + 2, T.buscar + 18], [105, 0], VAIVEN)}% 0` }}>
      <div style={{ position: "absolute", top: 58, left: 20, right: 20, height: 82, borderRadius: 41, background: C.blanco, boxShadow: "0 6px 26px rgba(12,14,28,.14)", display: "flex", alignItems: "center", gap: 18, padding: "0 26px" }}>
        <Icono n="volver" t={32} />
        <div style={{ lineHeight: 1.15 }}>
          <div style={{ fontSize: 27, fontWeight: 700, color: C.noche }}>Cartagena</div>
          <div style={{ fontSize: 21, fontWeight: 500, color: "#5F5868" }}>vie 12 - mar 16 de mar</div>
        </div>
      </div>
      <Tarjeta i={1} titulo="Casa con patio" lugar="Ciudad amurallada"><CasaColonial /></Tarjeta>
      <Tarjeta i={2} titulo="Cabaña en la isla" lugar="Islas del Rosario"><CabanaIsla /></Tarjeta>

      {/* Tarjeta elegida: crece hasta ocupar toda la pantalla */}
      <div
        style={{
          position: "absolute", left: mix(20, 0), top: mix(158, 0), width: mix(480, 520), height: mix(300, 1126), borderRadius: mix(34, 0),
          background: abre > 0.02 ? C.blanco : C.crema, overflow: "hidden", boxShadow: abre > 0 && abre < 1 ? "0 20px 60px rgba(12,14,28,.25)" : "none",
          translate: `0 ${anim(f, [en, en + 20], [260, 0])}px`, opacity: anim(f, [en, en + 8], [0, 1]),
          scale: String(anim(f, [en, en + 20], [0.92, 1], REBOTE) * presCard),
        }}
      >
        <div style={{ position: "absolute", left: mix(8, 0), right: mix(8, 0), top: mix(8, 0), height: mix(186, 440), borderRadius: `${mix(27, 0)}px ${mix(27, 0)}px ${mix(27, 40)}px ${mix(27, 40)}px`, overflow: "hidden" }}>
          <HotelMar />
        </div>
        <div style={{ position: "absolute", right: 0, top: abre * 46, width: 80, height: 80 }}><Corazon /></div>
        <div style={{ position: "absolute", top: mix(194, 452), left: mix(0, 8), right: 0, scale: String(mix(1, 1.14)), transformOrigin: "0 0" }}>
          <Datos titulo="Hotel frente al mar" lugar="Bocagrande, Cartagena" />
        </div>
        <div style={{ position: "absolute", top: 584, left: 30, right: 30, display: "flex", gap: 12 }}>
          {extras.map(([ic, t], i) => {
            const e = T.tocarTarjeta + 13 + i * 3;
            return (
              <div key={t} style={{ flex: 1, height: 104, borderRadius: 28, background: C.crema, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 23, fontWeight: 600, color: C.noche, opacity: anim(f, [e, e + 7], [0, 1]), translate: `0 ${anim(f, [e, e + 14], [60, 0])}px` }}>
                <Icono n={ic} t={38} />{t}
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", top: 718, left: 30, right: 30, height: 88, borderRadius: 44, background: C.noche, color: C.blanco, fontSize: 32, fontWeight: 700, display: "grid", placeItems: "center", opacity: anim(f, [T.tocarTarjeta + 18, T.tocarTarjeta + 24], [0, 1]), translate: `0 ${anim(f, [T.tocarTarjeta + 18, T.tocarTarjeta + 30], [70, 0])}px`, scale: String(presBtn) }}>
          Reservar
        </div>
      </div>

      {/* Confirmación: se abre en círculo desde el botón */}
      {f > T.reservar + 1 ? (
        <div style={{ position: "absolute", inset: 0, background: C.blanco, clipPath: `circle(${ok}px at 372px 762px)`, textAlign: "center", color: C.noche }}>
          <div style={{ position: "absolute", top: 520, left: 0, right: 0, opacity: anim(f, [T.lista + 2, T.lista + 8], [0, 1]) * fuera, translate: `0 ${anim(f, [T.lista + 2, T.lista + 14], [50, 0])}px` }}>
            <div style={{ fontSize: 52, fontWeight: 800, letterSpacing: "-0.03em" }}>¡Reserva lista!</div>
            <div style={{ fontSize: 28, fontWeight: 500, color: "#5F5868", marginTop: 8 }}>Hotel frente al mar</div>
          </div>
        </div>
      ) : null}
      <Toque en={T.tocarTarjeta} x={330} y={300} />
      <Toque en={T.reservar} x={372} y={762} claro />
    </div>
  );
};
