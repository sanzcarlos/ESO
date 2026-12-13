# ESO
Single Page Application (SPA) de contenido de la ESO

Web estática: no necesita Node.js ni proceso de build. Puede abrirse con doble clic en `index.html`
o copiarse (junto con sus carpetas) a cualquier ubicación.

Producción (se publica en dos plataformas a la vez):

- Cloudflare Workers: https://eso.sanzcarlos.workers.dev
- Vercel: https://eso-edu.vercel.app

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html`, `styles.css`, `script.js` | Landing page |
| `vendor/` | Dependencias locales (polyfill de popover), para funcionar sin conexión |
| `Geo/` | Aplicaciones de Geografía (selector de continentes y quiz del mapa de Europa, África y América). Ver `Geo/README.md` |
| `Ingles/` | Quizzes de inglés contra el reloj (Unit 4) con historial de sesión descargable/cargable. Selector en `Ingles/index.html`; 100 ejercicios cada uno: Present perfect (`present_perfect_quiz.html`, datos en `assets/pp-data.js`), Present perfect y Past simple (`past_simple_quiz.html`, `assets/ps-data.js`) y Vocabulary test (`vocabulary_test_quiz.html`, `assets/vx-data.js`) |
| `_headers` | Cabeceras de seguridad y de caché para Cloudflare |
| `vercel.json` | Las mismas cabeceras para Vercel (Vercel ignora `_headers`) |

Para añadir una asignatura nueva, crea una carpeta con su nombre (como `Geo/`), con su propio `README.md`
y sus recursos en `assets/`, y enlázala desde la sección "Asignaturas" de `index.html`.

## Despliegue en Cloudflare (Workers)

La web se publica en Cloudflare Workers como sitio estático, conectada al repositorio de GitHub
`sanzcarlos/ESO`. Cada `git push` a `main` la actualiza automáticamente.

Configuración del proyecto en el panel de Cloudflare (**Workers & Pages**):

- **Production branch**: `main`
- **Build command**: *(vacío)*
- **Directorio de assets**: la raíz del repositorio (`/`)

Las ramas distintas de `main` pueden generar una URL de previsualización.

El archivo `_headers` define las cabeceras de seguridad y de caché que aplica Cloudflare a los recursos estáticos.

## Despliegue en Vercel

La misma web se publica también en Vercel (https://eso-edu.vercel.app), conectada al mismo repositorio de GitHub
`sanzcarlos/ESO`. Cada `git push` a `main` la actualiza automáticamente, igual que en Cloudflare, y cada plataforma despliega por su cuenta.

Configuración del proyecto en Vercel (**Add New → Project → Import Git Repository**):

- **Framework Preset**: Other
- **Build Command** e **Install Command**: *(vacíos)*
- **Output Directory**: *(vacío; se sirve la raíz del repositorio)*

Las ramas distintas de `main` generan una URL de previsualización.

El archivo `vercel.json` define las mismas cabeceras de seguridad y de caché que `_headers`. Si cambias unas, actualiza también las otras.
