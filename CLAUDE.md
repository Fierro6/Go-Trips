# Go-Trips — guía para seguir desarrollando

App de viajes de Matias (rioplatense; hablarle en español de Argentina). Itinerario día por día, hoteles, vuelos, traslados, gastos, billetera, diario con fotos, traductor, IA para importar y planificar, cuentas con Supabase, viajes compartidos.

## Dónde está cada cosa
- `src/template.html` — **toda la app** (HTML + CSS + JS en un solo archivo). Acá se edita.
  - `__DATA__` (src/items.json: viaje de ejemplo a Japón), `__WELCOME__` y `__ICON__` (imágenes en base64) se reemplazan al compilar.
- `src/build.py` — compila: `python3 src/build.py` genera `build/Go-Trips.html` (versión web) y `www/index.html` (versión teléfono/PC).
- `tools/native-shim.html` — puente nativo que `tools/build_www.py` inyecta en `www/index.html`: IA con la clave del usuario (Claude o Gemini) o vía la cuenta, fotos en IndexedDB, guardar/compartir archivos (Capacitor Filesystem/Share), avisos, copia automática.
- `tools/offline.py` — en CI baja fuentes y librerías (xlsx, pdf.js, leaflet) a `www/lib` para que funcione sin internet.
- `.github/workflows/android.yml` — APK con Capacitor 6 → release `latest` (Go-Trips.apk).
- `.github/workflows/desktop.yml` — instalador Windows con Electron (`desktop/`) → release `desktop-latest` (Go-Trips-Setup.exe).
- `docs/` — GitHub Pages (https://fierro6.github.io/Go-Trips/): `index.html` (descargas, contraseña nueva, mail confirmado) y `viaje.html` (link de solo lectura para la familia).
- `supabase/` — SQL que el usuario corre a mano en el SQL Editor: `setup.sql` (tabla trips, fotos), `compartir.sql` (compañeros, invitaciones, links familia), `ia.sql` (límite diario de IA). `functions/ai/index.ts` es la Edge Function de IA; en Supabase quedó desplegada con el nombre **hyper-service** (la app prueba `hyper-service` y después `ai`).

## Flujo de trabajo
1. Editar `src/template.html` (o `tools/native-shim.html`).
2. `python3 src/build.py`
3. Probar: `node tests/test42.js $PWD/www/index.html` (y los demás tests). Usan Playwright con un Supabase simulado (`tests/mock2.js`); tienen que terminar con `errors []`.
4. Commit y push a `main` → GitHub Actions arma el APK y el instalador (≈10 min). Links fijos:
   - https://github.com/Fierro6/Go-Trips/releases/download/latest/Go-Trips.apk
   - https://github.com/Fierro6/Go-Trips/releases/download/desktop-latest/Go-Trips-Setup.exe

## Datos clave
- Supabase: URL `https://affosxbpirgxlmodptrv.supabase.co`, clave publicable `sb_publishable_A9LK9YApK0HKlz4d75SJpw_gWwiXyyS` (es pública, va en la app).
- **Nunca** poner en la app ni pedir por chat la clave secreta de Supabase (`sb_secret_…`/service_role) ni la clave de Gemini: la de Gemini vive como secreto `GEMINI_API_KEY` en Supabase.
- Sincronización: tabla `trips` (user_id, id, data jsonb, updated_at puesto por trigger), fusión de cambios en 3 vías (`merge3`), escritura con control de `updated_at`. Viajes de otro dueño se guardan localmente con id `idRemoto@8letrasDelDueño`.
- Login con mail y contraseña (Supabase Auth). "Confirm email" apagado. Site URL = la página de GitHub Pages.
- La app no tiene navegador de librerías: en el sandbox no hay acceso a CDNs; los tests corren con stubs.
- Para revisar un cambio en el sandbox: `window.__go` expone TRIPS, S, render, syncNow, etc.
