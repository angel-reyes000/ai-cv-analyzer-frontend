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
- Estilos solo con clases de Tailwind inline. Los colores son tokens semánticos definidos con `@theme` en `app/globals.css` (no uses hex sueltos): fondo `bg-background`, paneles/tarjetas `bg-card border border-border rounded-2xl`/`rounded-3xl`, texto secundario `text-muted-foreground`, botón primario `bg-primary` (navy), guardar `bg-accent` (verde), borrar `bg-destructive` o borde `border-red-200 text-destructive`, enlaces/foco `secondary`/`ring`, acento de marca `text-brand` (rosa del logo, con moderación). Títulos con `font-heading` (Poppins), texto con `font-sans` (Open Sans). Animaciones: `motion-safe:animate-fade-up`/`animate-fade-in` y `stagger-delay` para listas; toda animación debe respetar `motion-safe:`/`motion-reduce:`.
- Fondo de las secciones de `/analyzer` (y de sus modales de crear/editar): degradado de varios tonos con líneas onduladas, `app/components/aurora_background.tsx` (utilidad `bg-aurora` y tokens `aurora-*` en `globals.css`), puesto en `app/analyzer/layout.tsx`. Lo que va directo sobre el fondo usa texto claro: títulos `text-white`, descripciones `text-aurora-muted`, etiquetas pequeñas `text-aurora-accent`, contadores `bg-white/10 text-white`, foco `outline-white`. Tarjetas, formularios y fichas siguen en `bg-card`. Si cambias sus colores, mantén 4.5:1 de contraste con el texto claro en todos los tonos.
- Modales de crear o editar: usar `app/components/modal.tsx` (variante por defecto `screen`), que ocupa toda la pantalla debajo del navbar (`#navbar` en `menu.tsx`) sin taparlo, con barra superior (título + cerrar) y el contenido debajo; bloquea el scroll de la página, cierra con Esc y deja el navbar usable.
- Confirmaciones (borrar, quitar): no uses `confirm()`; usa `useConfirm()` de `app/components/confirm.tsx` (diálogo centrado, variante `dialog` del modal): `if (!(await confirmAction(mensaje, { title }))) return`.
- La ficha de solo lectura del candidato (skills, experiencia, educación...) está en `app/components/candidate_profile.tsx`, junto con `StatusBadge`, `SavedBadge`, `MatchScore` y `MatchBar`; reutilízala en vez de duplicarla.
- Textos de UI en inglés.

## Comandos

```powershell
npm run dev
npx tsc --noEmit
npm run lint
npm run build
```

No hay tests automatizados.
