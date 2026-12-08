# Go-Trips

Tu viaje día por día: itinerario, hoteles y vuelos, rutas, ideas cerca, traductor por foto, gastos, billetera y diario con sellos de pasaporte.

## Cómo instalar en Android
1. Abrí la sección **Releases** de este repositorio desde el teléfono.
2. Descargá **Go-Trips.apk** de la versión "latest".
3. Abrilo e instalalo (si Android lo pide, permití instalar apps de esta fuente).

Cada vez que se sube un cambio a `main`, GitHub Actions arma un APK nuevo. Se instala encima del anterior sin perder datos, porque todas las versiones usan la misma firma (`keystore/debug.keystore`, solo para uso personal).

## Claude en la app
En **Mis viajes → Configuración** pegá tu clave de API de Anthropic (console.anthropic.com). Queda guardada solo en el teléfono.

## Estructura
- `www/index.html`: la app (generada con `tools/build_www.py` a partir de la página de Go-Trips + `tools/native-shim.html`).
- `tools/native-shim.html`: adaptador para el teléfono (Claude con tu clave, fotos en el teléfono, copia de seguridad con el menú Compartir).
- `.github/workflows/android.yml`: compila el APK.
