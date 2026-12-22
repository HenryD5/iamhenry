# Módulo rain · Nimbo (`/rain`)

Ficha: `docs/changes/2026-12-11-rain-nimbo.md`. Maqueta: `docs/boceto/rain.html` (estructura, textos y comportamiento; no copiar su `<style>`).

## Ruta y layout

- `src/app/rain/page.tsx` (fuera de `(site)`), delgada: `generateMetadata` desde el módulo (indexable; en el sitemap y enlazada desde la tarjeta del portafolio de la home, grupo «Herramientas»), y
  `<SiteLayout footerVariant="minimal" floatingContactTrigger={<ContactFloatingTriggerView />}><RainView header={<ContactAppHeaderView />} /></SiteLayout>`.
- `SiteLayout` y `AppFooter` aceptan `footerVariant?: "full" | "minimal"` (por defecto `"full"`). `"minimal"` pinta solo la franja del copyright existente (`footer.copyright`), con la misma superficie oscura y el mismo contenedor.
- Constante `RAIN_PATH = "/rain"` en `src/modules/rain/routes.ts`.

## Estructura del módulo

```
src/modules/rain/
  types/rain.types.ts           Department, Province, GridForecast, PointForecast, WeatherIconName, RainLevel
  schemas/open-meteo.schema.ts  Zod de las respuestas que se usan (rejilla y punto)
  content/departments.ts        DEPARTMENTS: Piura activo (bbox y 8 provincias), Tumbes, Lambayeque, La Libertad, Lima desactivados
  content/rain-levels.ts        umbrales 20/50/80, color de cada nivel (tokens) y rampa de la capa (solo primary-300/500, opacidad ≤0,4)
  content/department-outlines.ts contorno [lon, lat] de cada departamento activo (geoBoundaries gbOpen, dominio público) para recortar la capa
  locales/es.json               todos los textos
  utils/weather-code.ts         WMO → icono lucide + clave de texto
  utils/rain-level.ts           probabilidad → nivel 0..3
  utils/rain-raster.ts          interpolación bilineal, rampa de color, píxeles RGBA de la capa y selección de puntos para gotas (puras)
  content/map-style.ts          estilo OpenFreeMap, ids de fuentes/capas, padding, escala del canvas
  utils/satellite.ts            píxel del infrarrojo de GOES → capa: gris oscuro transparente, gris claro como velo blanco, color de tormenta conservado (pura)
  utils/grid.ts                 puntos de la rejilla desde bbox y paso (0.2°)
  utils/forecast-summary.ts     titular, próxima lluvia, semana pasada vs próxima, día más caluroso (puras)
  utils/format.ts               hora corta es-PE, día corto/largo, mm
  services/open-meteo.ts        fetch puro de punto (cliente) y de rejilla (servidor)
  services/rain-grid.ts         server-only, "use cache" + cacheLife({ stale: 300, revalidate: 1800, expire: 7200 }); un fallo lanza dentro de la función cacheada (no se guarda) y se convierte en null fuera
  hooks/use-point-forecast.ts   pide el punto, refresca cada 10 min, estados loading/error
  hooks/use-device-location.ts  watchPosition; fuera del bbox → estado "outside"; permiso denegado → "denied"
  components/RainPicker.tsx          barra sticky: selects de departamento y provincia + botón Mi ubicación + mensaje aria-live
  components/RainMap.tsx             isla cliente con MapLibre GL + estilo vectorial OpenFreeMap positron (cargada con next/dynamic, ssr:false): capa continua de lluvia (canvas con interpolación bilineal, bajo las etiquetas, recortada al contorno del departamento con el borde difuminado ~4 km), gotas (capa symbol) donde ≥80 % en uno de cada dos puntos por eje y dentro del contorno, pin como Marker, clic = elegir punto
  components/RainNowPanel.tsx        panel oscuro sobre el mapa (debajo en móvil): icono grande, temperatura, titular, sensación/viento/UV en palabras
  components/RainTimeline.tsx        13 horas (Ahora + 12) bajo el mapa; botón con aria-pressed; elegir hora cambia mapa y panel
  components/RainSummaryCards.tsx    4 tarjetas: Próxima lluvia, Semana pasada, Próximos 7 días, Día más caluroso
  components/RainForecastTabs.tsx    UiTabs «Por horas» (24 h, barra de probabilidad) / «Por días» (7 previos en gris con lluvia registrada, hoy resaltado, 6 siguientes)
  components/RainOfficialAlerts.tsx  avisos vigentes y por empezar de SENAMHI del departamento (nivel, tipo, fechas)
  components/RainLightningData.tsx   servidor: pide los rayos dentro de un Suspense
  components/RainLightningLoader.tsx cliente: entrega los rayos a RainTool por LightningSetterContext
  components/satellite-layer.ts      protocolo goes-ir:// y fotogramas del satélite
  services/senamhi.ts, utils/senamhi.ts, schemas/senamhi.schema.ts, content/senamhi.ts  avisos de SENAMHI
  components/RainTool.tsx            cliente: estado (departamento, punto, hora) y composición
  views/RainView.tsx                 servidor: encabezado (icono + «Nimbo» + bajada + indicador En vivo) y RainTool con la rejilla inicial
```

## Datos

- Rejilla (servidor): `https://api.open-meteo.com/v1/forecast?latitude=…&longitude=…&hourly=precipitation_probability&forecast_hours=13&timeformat=unixtime` (≈130 puntos de 0,2° en Piura, para no pasar las 10 000 consultas diarias del plan gratis, que cuenta cada punto; coordenadas separadas por comas, 2 decimales). La respuesta es un array. El cliente vuelve a pedir la vista con `router.refresh()` cada 10 minutos; la rejilla se renueva en el servidor cada 30 minutos.
- Punto (cliente): `current=precipitation&hourly=temperature_2m,apparent_temperature,weather_code,precipitation_probability,precipitation,is_day,wind_speed_10m,uv_index&forecast_hours=24&past_hours=0&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&past_days=7&forecast_days=7&timezone=auto&timeformat=unixtime`. `daily` trae 14 días: índices 0–6 son la semana pasada, 7 es hoy.
- Fallos del servidor (rejillas de Open-Meteo, avisos de SENAMHI): la función con `"use cache"` no lanza (un error dentro de `use cache` rompe el prerender del build); devuelve `null` con `cacheLife(FAILED_FETCH_CACHE)` = `{ stale: 300, revalidate: 60, expire: 600 }`, así se reintenta al minuto y la página sigue prerenderizándose.
- Todo dato recibido se valida con Zod; un fallo muestra el estado de error del bloque, no rompe la página.

## Modos del mapa: Ahora y Pronóstico

- Dos botones (aria-pressed) arriba a la derecha: **Ahora** (por defecto) y **Pronóstico**; al elegir una hora del pronóstico se pasa a Pronóstico.
- **Ahora:** satélite infrarrojo de NASA GIBS (`GOES-East_ABI_Band13_Clean_Infrared`, WMTS EPSG:3857, nivel máximo 6, sin clave, CORS abierto). Se animan los últimos 7 fotogramas (uno cada 10 min, la última hora) a 700 ms por fotograma con pausa en el último; botón de pausa/reproducir y, con `prefers-reduced-motion`, queda fijo en el último. La hora más reciente sale de la cabecera `layer-time-actual` y se renueva cada 10 min; la leyenda dice «Satélite · hora (hace N min)» (GIBS publica con 20–40 min de retraso).
- El protocolo `goes-ir://` de MapLibre convierte cada píxel a °C con la paleta oficial (`content/ir-colormap.ts`, color más cercano) y lo pinta con la escala convencional: nubes en gris (−12 a −28 °C), lluvia en verde (−36 °C), lluvia fuerte en ámbar (−50 °C) y tormenta en rojo (−62 °C o menos), con los tokens `neutral-400`, `success-500`, `warning-500` y `danger-500`. Leyenda: Nubes · Lluvia · Lluvia fuerte · Tormenta. Los grises fríos de la paleta (−71 a −91 °C) se excluyen de la búsqueda porque coinciden con grises de superficie cálida y daban manchas rojas sueltas. Una tesela 404 (fuera del disco o aún no publicada) se dibuja transparente.
- En Ahora se oculta la capa de probabilidad; en **Pronóstico** se ve la probabilidad por hora de Open-Meteo con los mismos colores (Puede llover verde, Probable ámbar, Casi segura rojo; «Sin lluvia» no se pinta) y una barra `RainForecastPlayer` para avanzar: reproducir/pausar (una hora por segundo, 2 s en la última), deslizador nativo de 0 a 12 h y la hora elegida («2 p. m. · en 4 h»). La barra y la línea de horas comparten la hora. Debajo de la lluvia se pinta la nubosidad por hora (gris `neutral-500`, visible desde 40 %, opacidad máxima 0,38; leyenda «Nubes»), así al reproducir se ve cómo se mueven las nubes y lo que llega de fuera. Viene de una rejilla aparte (`services/cloud-grid.ts`, `hourly=cloud_cover`): recuadro del departamento ampliado 1° por lado, paso 0,5° (81 puntos en Piura), `cacheLife` con renovación cada hora. No se recorta al contorno; el borde del recuadro se difumina una celda. Consultas al día: 81 × 24 + 132 × 48 ≈ 8 300, bajo el límite gratis de 10 000. Al pulsar «Pronóstico» las horas se reproducen solas desde «Ahora» (no con `prefers-reduced-motion` ni al llegar eligiendo una hora en la línea).
- En móvil la leyenda va arriba, bajo los botones de modo, para que el botón flotante «Hablemos» no la tape.

## Capa de rayos

- Botón «Rayos» (aria-pressed) junto a los modos; apagado por defecto. Icono `zap` amarillo por destello; la leyenda dice cuántos hubo en los últimos 10 minutos y hasta qué hora.
- Fuente: detector GLM de GOES-19, archivos `GLM-L2-LCFA` del bucket público `noaa-goes19` (S3, sin clave, uno cada 20 s). `services/lightning.ts` (server-only, `"use cache"` + `cacheLife({ stale: 120, revalidate: 300, expire: 900 })`) lista las carpetas horarias, baja los archivos de los últimos 10 minutos de 6 en 6, los escribe en una carpeta temporal y los lee con `h5wasm/node` (`flash_lat`, `flash_lon`); se quedan los destellos dentro del recuadro del departamento más 1°. Un fallo no se guarda en la caché.
- `h5wasm` va en `serverExternalPackages` de `next.config.ts`.
- `getLightning` llama a `connection()`: los rayos se calculan en la visita (con caché) y llegan por streaming. La vista pasa a `RainTool` un `lightningSlot` con `<Suspense><RainLightningData /></Suspense>`; ese componente de servidor espera los datos y `RainLightningLoader` los entrega a `RainTool` por `LightningSetterContext`. Así el resto de `/rain` se prerenderiza (◐) aunque bajar ~30 archivos tarde 20–45 s desde una conexión lenta.
- Comprobado el 2026-12-11: el recorrido completo funciona (0 rayos en Piura en la ventana, contrastado con una lectura aparte: 132 en Perú, 0 en el área).

## Avisos de SENAMHI

- Fuente: la API pública que usa la web de SENAMHI, `servicios.senamhi.gob.pe/api/risks/weather-warnings` (desde el 2026-12-22; la página anterior con `AVMET_FILAS` ya no existe). La lista es nacional; los departamentos solo vienen en el detalle (`/{id}`), así que se pide el de cada aviso vigente o por empezar. Si falla uno, falla toda la lectura para no ocultar un aviso. El nivel es el del aviso completo, no el del departamento. `services/senamhi.ts` usa `"use cache"` con `cacheLife({ stale: 900, revalidate: 3600, expire: 21600 })`; un fallo se guarda solo un minuto.
- Se muestran solo los vigentes y los emitidos por empezar, del más grave al más leve, en lenguaje sencillo: nivel (Amarillo · moderado, Naranja · fuerte, Rojo · extremo, con tokens `warning`/`danger`), tipo (Lluvias, Llovizna, Más calor de día, Noches más calurosas, Frío, Viento fuerte) y fechas («Ya rige · hasta el 14 dic.» o «Empieza el 12 dic. · hasta el 14 dic.»). Cada fila enlaza al aviso oficial; el título oficial va en `title`.
- Sin avisos: «SENAMHI no tiene avisos para {departamento} ahora.»; si falla la lectura, un mensaje y el enlace «Ver en SENAMHI».

## Comportamiento

- Al cargar: Piura / provincia Piura; el botón «Mi ubicación» pide permiso solo al pulsarlo.
- Con ubicación en vivo: si la persona se mueve más de ~1 km, se recalcula; fuera del departamento: «Por ahora Nimbo solo cubre Piura.»
- Clic en el mapa dentro del bbox: elige ese punto y selecciona la provincia más cercana.
- Indicador «En vivo · actualizado hace N min» (se actualiza cada minuto).
- Sin JavaScript: se ve el encabezado y un mensaje; con `prefers-reduced-motion`, sin animaciones (el punto del indicador es estático; un pulso, si se quiere, es tarea de `motion-builder`).

## Diseño

- Tokens de `theme.css`; utilidades Tailwind; iconos de `lucide-react` (Sun, Moon, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudLightning, CloudSnow, Droplet, Wind, Thermometer, SunMedium, MapPin, Map, LocateFixed, Umbrella, History, CalendarDays, TriangleAlert).
- Colores de nivel: `neutral-200`, `primary-300`, `primary-500`, `primary-800`.
- Escritorio 1440: mapa de alto `min(68vh,44rem)`, panel sobre el mapa arriba a la izquierda, leyenda abajo a la derecha. Móvil 390: panel debajo del mapa, línea de horas y pronóstico con scroll horizontal, tarjetas en 2 columnas.
- El CSS de MapLibre se importa en `RainMap.tsx` (`maplibre-gl/dist/maplibre-gl.css`); es CSS de librería, no CSS propio.

### Cuota de Open-Meteo

- Si Open-Meteo responde 429 (cuota diaria agotada), la página muestra un aviso con la hora local en que vuelve (medianoche UTC) en lugar del error genérico.
- En desarrollo, `services/dev-grid-cache.ts` guarda las rejillas en `.next/cache/rain-dev/` durante 30 minutos para que las recargas no gasten cuota; en producción no actúa.
- Respaldo del pronóstico del punto: si Open-Meteo falla (429 u otro error), el navegador pide `GET /rain/met-forecast?lat&lon` (`src/app/rain/met-forecast/route.ts`). El servidor consulta MET Norway Locationforecast 2.0 (gratis, sin clave, exige User-Agent con el sitio), lo guarda 30 min por punto redondeado a 0,01° y lo adapta a `PointForecast` (`utils/met-norway.ts`). MET no da probabilidad para Perú: se estima por milímetros (<0,1 → 0 %, <0,5 → 40 %, <2 → 70 %, si no 90 %). Tampoco da la semana pasada: la tarjeta y los días previos se ocultan y un aviso explica la fuente.
- Excepción a «las rutas solo importan vistas»: el Route Handler `src/app/rain/met-forecast/route.ts` importa el schema de la consulta y el servicio de MET Norway. Solo acepta coordenadas decimales dentro de la caja de un departamento activo (400 fuera), para no abrir la ruta a cualquier punto del planeta.
