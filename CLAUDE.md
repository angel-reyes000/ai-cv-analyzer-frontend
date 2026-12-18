@AGENTS.md

# CLAUDE.md — ai-cv-analyzer-frontend

Contexto para agentes. Ver `README.md` para estructura, variables de entorno y puesta en marcha.

## Qué es

Frontend Next.js 16 (App Router) de un analizador de CVs con IA. Consume la API FastAPI de `../ai-cv-analyzer-backend` (ver su `CLAUDE.md` para endpoints y tablas). **Antes de usar APIs de Next, lee la guía en `node_modules/next/dist/docs/`** (ver `AGENTS.md`).

## Convenciones del código (respétalas)

- Páginas en `app/analyzer/**/page.tsx` como Client Components (`"use client"`), estado con `useState`, carga inicial en un `useEffect(() => {...}, [])` que define y llama funciones `async` locales.
- Peticiones con `fetch(\`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/<router>/<endpoint>\`)`, cabeceras `'content-type': 'application/json'` y `authorization: \`Bearer ${token}\``; el token sale de `localStorage.getItem('token')`. Patrón: `const data = await response.json()`, `if (response.status != 200) {...; return}`, `try/catch` con `console.log("Error in <fn>: ", error)`.
- Las funciones que llaman a la API se nombran igual que el endpoint del backend (`getCandidates`, `updateCandidate`, `postJobVacancy`...).
- Tipos de datos en `app/schemas.ts`, con los mismos nombres de campos que las columnas SQL, incluidas las erratas `compability` y `lenguages`.
- Validaciones de formulario en `app/validations.ts`; sus límites reflejan las columnas de `001_tables.sql` del backend y los modelos de `app/schemas.py`. Si cambia una tabla, actualiza los tres.
- Estilos solo con clases de Tailwind inline. Paleta: fondo `bg-blue-800`, paneles `bg-blue-900`, chips `bg-blue-400 rounded-2xl`, botones primarios `bg-blue-500`/`bg-green-600`, acento `bg-pink-400`.
- Modales: usar `app/components/modal.tsx`, que se posiciona debajo del navbar (`#navbar` en `menu.tsx`) y bloquea el scroll del body.
- Textos de UI en inglés.

## Comandos

```powershell
npm run dev
npx tsc --noEmit
npm run lint
npm run build
```

No hay tests automatizados.
