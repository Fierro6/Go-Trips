# Spec: Transiciones animadas entre placas

## Problem Statement

El video Remotion de la app de turismo expedia-app-turismo se compone de cuatro placas (Placa1Gancho, Placa2Busqueda, Placa3Reserva, Placa4Cierre) apiladas una sobre otra. Actualmente no hay un sistema unificado de transición entre ellas: cada placa maneja su propia opacidad con llamadas sueltas a `anim()`, aparecen y desaparecen de forma abrupta, no hay solapamiento coordinado entre la que sale y la que entra, y la cámara no se mueve durante los cambios de escena. El resultado es que el video se siente como un recorte brusco entre pantallas en lugar de un flujo continuo de 10 segundos.

## Solution

Un sistema de transiciones centralizado que cada placa consume a través de un hook `useTransicion`, con rangos de frames definidos en `tema.ts`, duraciones consistentes (10 cuadros), solapamiento de 4 cuadros entre la placa que sale y la que entra, easing distinto por pareja de escenas (suave, vaivén, rebote) y un pan lateral de cámara durante la transición de Búsqueda a Reserva. Cada placa solo declara su opacidad de entrada y salida; Video.tsx no necesita conocer los rangos internos.

## User Stories

1. Como espectador del video, quiero ver una transición suave de desvanecido entre la placa del gancho y la de búsqueda, para que el cambio de escena no sea brusco.
2. Como espectador del video, quiero que la placa de búsqueda entre mientras la del gancho todavía está saliendo (solapamiento), para que no haya un momento en el que la pantalla quede vacía.
3. Como espectador del video, quiero que la transición de gancho a búsqueda use una curva de easing suave, para que el movimiento se sienta natural y acorde al tono del video.
4. Como espectador del video, quiero que durante la transición de búsqueda a reserva la cámara haga un pan lateral, para que el cambio de escena esté acompañado de movimiento de cámara y no solo de opacidad.
5. Como espectador del video, quiero que la transición de búsqueda a reserva use una curva de easing tipo vaivén, para que el pan lateral tenga carácter y energía.
6. Como espectador del video, quiero que la placa de reserva entre mientras la de búsqueda todavía está saliendo (solapamiento), para mantener la continuidad visual.
7. Como espectador del video, quiero que la transición de reserva a cierre use una curva de easing con rebote, para darle un carácter distintivo y cerrado al final del video.
8. Como espectador del video, quiero que la placa de cierre entre mientras la de reserva todavía está saliendo (solapamiento), para que no haya corte negro entre escenas.
9. Como espectador del video, quiero que cada transición dure 10 cuadros (un tercio de segundo a 30 fps), para que sean rápidas y contundentes sin interrumpir el ritmo del video.
10. Como espectador del video, quiero que las opacidades se clampeen fuera de su rango de frames, para que una placa no aparezca antes ni desaparezca después de su momento asignado.
11. Como desarrollador, quiero un único hook reutilizable para declarar la opacidad de entrada y salida de cualquier placa, para no duplicar lógica de interpolación en cada escena.
12. Como desarrollador, quiero que los rangos de frames de cada transición vivan en un solo lugar (tema.ts), para poder ajustar el timing global sin tocar cada placa.
13. Como desarrollador, quiero que cada placa gestione su propia opacidad y que Video.tsx solo se encargue del orden de apilamiento, para mantener la separación de responsabilidades.
14. Como desarrollador, quiero que el easing de cada transición sea configurable por pareja de escenas, para adaptar el carácter de cada cambio de escena de forma independiente.
15. Como desarrollador, quiero que la cámara siga funcionando como conductor del video (zoom en T1 y T3, pan en T2) sin entrar en conflicto con las opacidades de transición, para que el movimiento de cámara y el desvanecido se complementen.

## Implementation Decisions

- Se crea un hook `useTransicion([a, b], direccion, easing)` que devuelve un valor de opacidad entre 0 y 1, con `"entrada"` (0→1) y `"salida"` (1→0), extrapolación clamp en ambos extremos y easing parametrizable (por defecto suave).
- Se definen tres objetos de transición en `tema.ts`: TR1 (gancho→búsqueda, easing suave), TR2 (búsqueda→reserva, easing vaivén) y TR3 (reserva→cierre, easing rebote), cada uno con rangos `sale` y `entra` de 10 cuadros y 4 cuadros de solapamiento.
- Cada placa declara su opacidad como producto de su opacidad de entrada y su opacidad de salida (cuando participa en dos transiciones), eliminando las llamadas internas a `anim()` para opacidad y los bloques `if (f < X) return null`.
- La cámara (`camara`) reutiliza su lógica existente de zoom para T1 y T3, y añade un pan lateral en X sobre el estado RESERVA durante los cuadros de T2, con curva vaivén y retorno al centro.
- Video.tsx no cambia: mantiene el orden de apilamiento actual (placas de búsqueda y reserva bajo el celular, cierre al tope) y cada placa autogestiona su opacidad.

## Testing Decisions

- Los tests deben verificar el comportamiento externo: que la opacidad de una placa sea 0 antes de su rango de entrada, 1 dentro del rango de solapamiento pleno y 0 después de su rango de salida, y que el producto de entrada×salida dé una transición continua sin huecos.
- Se probará el hook `useTransicion` directamente: valores en los bordes del rango, fuera del rango (clamp a 0 o 1), y las dos direcciones.
- No se priorizan tests de renderizado visual (snapshot) porque el valor entregable es el video renderizado; la verificación principal es el typecheck (`tsc --noEmit`) y el lint (`eslint src`), que ya pasan.
- Prior art: no existen tests unitarios previos en el proyecto; cualquier test nuevo seguiría la convención de Remotion/Jest si el equipo decide agregarlos después.

## Out of Scope

- Sincronizar las transiciones con una pista de audio externa (el timing es puramente por frames, como se acordó).
- Modificar la duración total del video, el FPS o la resolución (300 cuadros, 30 fps, 1920x1080 se mantienen).
- Añadir nuevas placas o escenas más allá de las cuatro existentes.
- Cambiar el contenido gráfico interno de cada placa (solo su opacidad de entrada/salida se centraliza).
- Exportar o renderizar el video como parte de esta spec (se asume que el render ya existe y solo se verifica que compile).

## Further Notes

- El diseño provino de una sesión de grilling de 3 rondas donde todas las decisiones se aceptaron ("sí" unánime): duración fija de 10 cuadros, solapamiento de 4, easing distinto por par, celular persistente entre búsqueda y reserva, hook centralizado, y reuso de `camara()` para T1/T3 con pan lateral solo en T2.
- Los rangos exactos a implementar: T1 sale[50,60]/entra[56,66] suave; T2 sale[155,165]/entra[161,171] vaivén; T3 sale[208,218]/entra[214,224] rebote.
- La implementación ya está escrita y verificada con `tsc --noEmit` y `eslint src` (sin errores). Esta spec documenta lo construido para que un agente futuro pueda continuar o para que el equipo revise el diseño antes de tocar las placas.
