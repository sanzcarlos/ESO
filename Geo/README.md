# Geo
Aplicaciones de Geografía.

## Selector de continentes

`index.html` es la página de entrada: muestra una tarjeta por continente (estilos en `assets/geo-index.css`, sobre los de `../styles.css`). **Europa**, **África** y **América** están disponibles.

Para activar un continente nuevo:
1. Genera sus datos con `tools/` (ver abajo) y crea su página (por ejemplo `africa_map_quiz.html`) copiando `america_map_quiz.html`: cambia los textos, el `viewBox` del SVG, `--map-ratio`, `window.QUIZ_CFG` y los scripts `africa-data.js` / `africa-map.js`. El código del quiz (`quiz*.js`, `quiz*.css`) es común a todos los continentes.
2. En `index.html`, quita `is-soon` de su tarjeta, cambia el título `<h3>` por un enlace `<a class="card-link" href="...">` y el distintivo por `<span class="badge badge-ok">Disponible</span>`.
3. Usa en el quiz un enlace "← Continentes" hacia `index.html` y una clave propia en `window.QUIZ_CFG.key` (también define el nombre de los archivos descargados) para no mezclar el historial de continentes distintos.

## Quiz de mapas

- **`africa_map_quiz.html`** — África: 37 lugares (océanos y mares, ríos y lagos, relieve, costas, desiertos e islas). Mapa vectorial generado con `tools/` a partir de Natural Earth. Clave de historial `afQuiz`.
- **`america_map_quiz.html`** — América: 53 lugares (océanos y mares, ríos y lagos, relieve, costas, islas y el desierto de Atacama). Mapa vectorial generado con `tools/` a partir de Natural Earth (proyección acimutal equivalente de Lambert, 4400×4242 px). Clave de historial `amQuiz`.

### Europa

- **`europe_map_quiz_v5.html`** — versión actual. Mapa vectorial (nítido a cualquier zoom), accesible con teclado y lector de pantalla, tema claro/oscuro y adaptado a móvil. Los recursos están en `assets/`.
- `europe_map_quiz_v4.html` — versión anterior (mapa en imagen), conservada como referencia.

Funciona sin servidor ni instalación: basta con abrir el HTML (por ejemplo con doble clic) y mantener junto a él la carpeta `assets/`.

### Estructura de `assets/`
| Archivo | Contenido |
| --- | --- |
| `quiz.css` | Tokens (claro/oscuro), barra superior, barra de estado, mapa, panel y diálogos comunes |
| `quiz-history.css` | Ventana del historial: gráfico y tabla responsive |
| `quiz-utils.js` | Configuración compartida (`window.QUIZ_CFG`: clave de almacenamiento, nombre y slug; por defecto Europa) (14 en 14, tiempo), utilidades de DOM, formato y almacenamiento |
| `quiz.js` | Ejercicio, mapa (zoom, teclado, marcas) y corrección |
| `quiz-history.js` | Historial: guardar, descargar, cargar y borrar. Recibe cada prueba con el evento `quiz:finished` |
| `europe-data.js`, `europe-map.js` | Lugares y mapa vectorial de Europa |
| `america-data.js`, `america-map.js`, `america-land.webp`, `america-sea.webp` | Lugares, mapa vectorial y texturas de relieve/fondo marino de América (generados con `tools/`) |
| `africa-data.js`, `africa-map.js`, `africa-land.webp`, `africa-sea.webp` | Lugares, mapa vectorial y texturas de relieve/fondo marino de África |

Son scripts clásicos cargados con `defer` en este orden (quiz-utils → quiz → quiz-history), sin módulos ni `fetch`, para que siga funcionando con doble clic (`file://`).

### Diseño
- **Barra de estado fija**: muestra siempre el lugar que toca, los colocados y el tiempo, también en móvil al desplazarse entre el mapa y la lista.
- **Pantallas anchas**: el mapa completo cabe en la ventana y el panel de lugares queda fijo a su lado.
- **Barra de herramientas del mapa** con una sola parada de tabulador (las flechas mueven entre botones).
- **Historial en móvil**: la tabla se convierte en tarjetas.

### Número de lugares y tiempo
El menú **Lugares** de la barra superior permite elegir 14, 28, 42 o 56 (todos) lugares. El tiempo es proporcional: 15 minutos por cada 14 lugares (15, 30, 45 y 60 minutos). La elección se recuerda entre sesiones y no se puede cambiar durante una prueba.

### Historial
El botón **Historial** muestra las pruebas realizadas (fecha, lugares, aciertos, porcentaje y tiempo) con un gráfico de evolución. Se guarda únicamente en el `localStorage` del navegador: no se envía nada a ningún servidor.
- **Descargar** genera un archivo `.json` con todas las pruebas.
- **Cargar** importa un archivo descargado y lo fusiona con el historial actual (sin duplicar pruebas); los registros no válidos se descartan.
- **Borrar** elimina el historial de este navegador (pide confirmación).

### Mapa
El mapa base es vectorial: costas, lagos, ríos y fronteras se dibujan como trazos que no se pixelan al ampliar, sobre una textura de relieve y fondo marino suave (`assets/europe-land.webp`, `assets/europe-sea.webp`). Usa la misma proyección (cónica conforme de Lambert) y las mismas coordenadas que el mapa anterior, por lo que los lugares y su corrección son idénticos.

Datos geográficos: [Natural Earth](https://www.naturalearthdata.com/) (dominio público).

## Datos de otros continentes (herramientas)

`tools/` contiene los scripts de Node.js que generan y comprueban los datos de un continente a partir de [Natural Earth](https://www.naturalearthdata.com/) (dominio público). No hacen falta para usar los quizzes, solo para regenerar los datos.

| Archivo | Función |
| --- | --- |
| `tools/build-continent.js` | Proyecta (acimutal equivalente de Lambert), recorta y simplifica costas, lagos, ríos, fronteras y relieve; escribe `assets/<continente>-data.js` y `assets/<continente>-map.js`, además de los SVG de relieve (`relief-<continente>-*.svg`) en la carpeta de Natural Earth. Si existen las texturas `assets/<continente>-land.webp` y `-sea.webp`, el mapa las usa como fondo |
| `tools/render-relief.js` | Convierte esos SVG en las texturas `assets/<continente>-land.webp` y `-sea.webp` (relieve y fondo marino). No necesita librerías: usa Chrome o Edge sin interfaz (ruta en `CHROME_PATH` si no se encuentran) |
| `tools/verify-continent.js` | Comprueba cada lugar contra Natural Earth (ríos, lagos, regiones, picos, islas) y detecta lugares solapados |
| `tools/continents/<continente>.js` | Lista de lugares (coordenadas lon/lat y tolerancia en km), encuadre del mapa y, opcionalmente, `overlaps`: pares de lugares cuyo solapamiento es intencionado (p. ej. un lago sobre su río) |

```
node Geo/tools/build-continent.js africa <carpeta-natural-earth>   # datos, mapa y SVG de relieve
node Geo/tools/render-relief.js africa <carpeta-natural-earth>     # texturas WebP
node Geo/tools/build-continent.js africa <carpeta-natural-earth>   # de nuevo, para que el mapa use las texturas
node Geo/tools/verify-continent.js africa <carpeta-natural-earth>
```

La carpeta de Natural Earth debe contener, como `.json`, los GeoJSON: `land` (`ne_50m_land`), `lakes` (`ne_50m_lakes`), `rivers` (`ne_50m_rivers_lake_centerlines`), `borders` (`ne_50m_admin_0_boundary_lines_land`), `regions` (`ne_10m_geography_regions_polys`) y `peaks` (`ne_10m_geography_regions_elevation_points`). Opcional, para el relieve: `glaciers` (`ne_50m_glaciated_areas`).

Las texturas de África y América son una aproximación pintada a partir de las regiones (desiertos, mesetas, cordilleras, llanuras), las cotas de los picos y los glaciares de Natural Earth, difuminadas; no son un relieve sombreado real como el de Europa.

### Estado
- **África**: página del quiz disponible (`africa_map_quiz.html`), 37 lugares verificados (0 problemas; el solapamiento Lago Nasser/Nilo está declarado como intencionado), mapa 4400×4160 px, con texturas de relieve y fondo marino. Clave de historial `afQuiz`.
- **América**: página del quiz disponible (`america_map_quiz.html`): 53 lugares verificados con `verify-continent.js` (0 problemas; solo quedan solapamientos parciales aceptables, p. ej. Andes con Patagonia y Atacama). Con texturas de relieve y fondo marino. El trazado de los Andes pasa por el lado chileno a la altura del Aconcagua para que un clic en el pico no puntúe también como Andes.
