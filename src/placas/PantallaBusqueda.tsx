import { Img, staticFile, useCurrentFrame } from "remotion";
import { Icono, NombreIcono } from "../Iconos";
import { Toque } from "../Toque";
import { anim, C, FUENTE, REBOTE, SUAVE, T } from "../tema";

const DESTINO = "Cartagena";

const Fila: React.FC<{ icono: NombreIcono; entra: number; activa?: number; children: React.ReactNode }> = ({ icono, entra, activa = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        height: 82, borderRadius: 41, display: "flex", alignItems: "center", gap: 16, padding: "0 26px", marginBottom: 14,
        background: C.blanco, boxShadow: `0 6px 26px rgba(12,14,28,.12), inset 0 0 0 ${activa * 3.5}px ${C.noche}`,
        fontSize: 27, fontWeight: 600, color: C.noche, whiteSpace: "nowrap",
        translate: `0 ${anim(f, [entra, entra + 18], [90, 0])}px`, opacity: anim(f, [entra, entra + 9], [0, 1]),
      }}
    >
      <Icono n={icono} t={33} />
      {children}
    </div>
  );
};

// Pantalla de inicio de la app: categorías, destino, fechas, huéspedes y botón Buscar
export const PantallaBusqueda: React.FC = () => {
  const f = useCurrentFrame();
  const letras = Math.max(0, Math.min(DESTINO.length, Math.floor((f - T.escribir) / 2.5) + 1));
  const activa = anim(f, [T.tocarCampo, T.tocarCampo + 6], [0, 1]);
  const lleno = letras > 0;
  const listo = T.escribir + DESTINO.length * 2.5;
  const pulso = anim(f, [listo, listo + 5], [0, 1]) * anim(f, [listo + 5, listo + 14], [1, 0]);
  const presion = anim(f, [T.buscar - 4, T.buscar], [1, 0.94]) + anim(f, [T.buscar, T.buscar + 8], [0, 0.06], REBOTE);
  const cats: [NombreIcono, string][] = [["cama", "Hospedaje"], ["avion", "Vuelos"], ["auto", "Autos"]];
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: FUENTE }}>
      <div
        style={{
          position: "absolute", top: 68, left: 160, width: 200, height: 62, borderRadius: 31, background: C.blanco,
          display: "flex", alignItems: "center", justifyContent: "center",
          opacity: anim(f, [68, 76], [0, 1]), scale: String(anim(f, [68, 84], [0.7, 1], REBOTE)),
        }}
      >
        <Img src={staticFile("marca/logo-expedia.svg")} style={{ width: 150, height: (150 * 47) / 211, translate: "0 -1px" }} />
      </div>
      <div
        style={{
          position: "absolute", left: 0, right: 0, top: 312, bottom: -60, background: C.blanco, borderRadius: "44px 44px 0 0", padding: "22px 26px",
          translate: `0 ${anim(f, [60, 80], [260, 0], SUAVE)}px`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", padding: "0 14px", marginBottom: 20, borderBottom: `2px solid ${C.linea}` }}>
          {cats.map(([ic, t], i) => (
            <div key={t} style={{ width: 138, display: "flex", flexDirection: "column", alignItems: "center", gap: 5, fontSize: 22, fontWeight: 600, color: C.noche, paddingBottom: 12, position: "relative", opacity: anim(f, [66 + i * 3, 76 + i * 3], [0, 1]), translate: `0 ${anim(f, [66 + i * 3, 82 + i * 3], [40, 0])}px` }}>
              <Icono n={ic} t={42} relleno={i === 0 ? C.amarillo : "none"} />
              {t}
              {i === 0 ? <div style={{ position: "absolute", bottom: -2, left: 6, right: 6, height: 5, borderRadius: 3, background: C.noche }} /> : null}
            </div>
          ))}
        </div>
        <Fila icono="pin" entra={69} activa={activa}>
          {lleno ? <span style={{ fontWeight: 700, fontSize: 31 }}>{DESTINO.slice(0, letras)}</span> : <span style={{ color: C.gris, opacity: 1 - activa * 0.5 }}>¿A dónde vas?</span>}
          {f >= T.tocarCampo + 2 && f < T.buscar ? <span style={{ width: 3.5, height: 36, marginLeft: -12, background: C.azul, borderRadius: 2, opacity: f > listo && Math.floor(f / 6) % 2 ? 0 : 1 }} /> : null}
        </Fila>
        <Fila icono="fecha" entra={73}>vie 12 - mar 16 de mar</Fila>
        <Fila icono="persona" entra={77}>2 personas, 1 habitación</Fila>
        <div
          style={{
            height: 84, borderRadius: 42, background: C.noche, color: C.blanco, fontSize: 31, fontWeight: 700, marginTop: 20,
            display: "flex", alignItems: "center", justifyContent: "center",
            opacity: anim(f, [80, 88], [0, 1]), translate: `0 ${anim(f, [80, 98], [90, 0])}px`, scale: String(presion + pulso * 0.04),
          }}
        >
          Buscar
        </div>
      </div>
      <Toque en={T.tocarCampo} x={330} y={505} />
      <Toque en={T.buscar} x={372} y={790} claro />
    </div>
  );
};
