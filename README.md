# AI CV Analyzer — Frontend

Interfaz web en **Next.js (App Router)** para analizar CVs en PDF contra vacantes de empleo con IA, gestionar las vacantes y dar seguimiento a los candidatos guardados.

La API (FastAPI + PostgreSQL) vive en el repositorio hermano `ai-cv-analyzer-backend`.

## Stack

- Next.js 16.5 (App Router, `cacheComponents`, Turbopack), React 19.3, TypeScript (strict)
- Tailwind CSS 4 (vía `@tailwindcss/turbopack`)
- `react-icons`
- Sin librería de estado ni de fetching: `useState`/`useEffect` + `fetch`

## Estructura

```
app/
  layout.tsx                  # Layout raíz (fuentes Geist, globals.css)
  page.tsx                    # Login (email → crear contraseña o iniciar sesión)
  schemas.ts                  # Interfaces TS que reflejan las respuestas del backend
  validations.ts              # Validaciones de formularios (reflejan las tablas SQL)
  components/
    menu.tsx                  # Navbar (id="navbar")
    footer.tsx
    modal.tsx                 # Modal que cubre la pantalla excepto el navbar
  analyzer/
    layout.tsx                # Menu + contenido + Footer
    page.tsx                  # "Analysis": subir CVs, elegir vacante, ver/editar/borrar candidatos
    job_vacancies/page.tsx    # "Job vacancies": listar, crear y editar vacantes (modal)
    saved_contacts/page.tsx   # "Saved contacts": tabla de guardados + modal de detalle
```

## Variables de entorno (`.env`)

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_BACKEND_CONNECTION` | URL base del backend, p. ej. `http://localhost:8000` |

## Puesta en marcha

```powershell
npm install
npm run dev
```

Abre http://localhost:3000. El backend debe estar corriendo y su `FRONTEND_CONNECTION` debe apuntar a esta URL (CORS).

Otros scripts: `npm run build`, `npm run start`, `npm run lint`.

## Autenticación

El login guarda el JWT en `localStorage` (`token`). Cada página lo lee y lo manda como `authorization: Bearer <token>` en las peticiones.

## Secciones

- **Analysis** (`/analyzer`): sube uno o más PDFs (se descartan archivos que no son PDF y repetidos), elige la vacante y lanza el análisis. Lista los candidatos; al seleccionar uno se ve su detalle, se puede cambiar estado/nota, guardarlo como contacto o borrarlo.
- **Job vacancies** (`/analyzer/job_vacancies`): tarjetas de vacantes; crear o editar abre un modal con el formulario.
- **Saved contacts** (`/analyzer/saved_contacts`): tabla de candidatos guardados; al hacer clic en una fila se abre un modal con todos sus datos en solo lectura, excepto **estado** y **nota**, que se pueden editar.
