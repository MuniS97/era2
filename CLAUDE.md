# ERA2 Frontend — Project Guide

> **ERA2.ai** — a Russian-language ("ru") AI-model aggregator: one subscription for 90+ neural
> networks (text, image, video, audio), priced in rubles, no VPN required. This is the SPA frontend.

## Stack

| Concern        | Choice                                                            |
|----------------|-------------------------------------------------------------------|
| Framework      | React **19** + TypeScript (strict)                                |
| Build / dev    | **Vite 7** (`vite dev` on port **8080**), ESM, `type: module`     |
| Styling        | **Tailwind CSS v4** (via `@tailwindcss/vite`), `tw-animate-css`   |
| UI primitives  | **shadcn/ui** (new-york style) over **Radix UI**, `lucide-react` icons |
| Forms / valid. | `react-hook-form` + `zod` (`@hookform/resolvers`)                 |
| Animation      | `framer-motion`                                                   |
| Charts/extras  | `recharts`, `embla-carousel`, `cmdk`, `sonner`, `vaul`, `react-day-picker` |
| Fonts          | Geist + Geist Mono (`@fontsource-variable`)                       |
| Routing        | **Custom** (no react-router) — see below                          |
| Package mgr    | **Yarn 4** (`yarn@4.14.1`)                                        |

Path alias: `@/*` → `src/*` (configured in `tsconfig.json` + `vite.config.ts` + `vite-tsconfig-paths`).

## Scripts

```bash
yarn dev          # vite dev server (port 8080)
yarn build        # production build
yarn build:dev    # build in development mode
yarn preview      # preview built output
yarn lint         # eslint .
```

## Architecture — Feature-Sliced Design (FSD)

`src/` is organized into layered slices. Lower layers may only import from layers below them.
Each slice exposes a public API via an `index.ts` barrel; import from the barrel, not deep paths.

```
app → pages → widgets → features → entities → shared
```

| Layer (file count) | Path             | Responsibility                                                        |
|--------------------|------------------|----------------------------------------------------------------------|
| **app** (4)        | `src/app`        | Composition root: `App.tsx`, providers, router, global `styles.css`   |
| **pages** (20)     | `src/pages`      | Route-level screens (one component per route)                         |
| **widgets** (9)    | `src/widgets`    | Composite UI blocks: `layout/` (Layout, RightPanel), `navigation/` (Header, Sidebar, MegaMenu, dropdowns) |
| **features** (56)  | `src/features`   | User-facing capabilities with their own state/API (see below)         |
| **entities** (47)  | `src/entities`   | Business domain models + their API/data (see below)                   |
| **shared** (65)    | `src/shared`     | Reusable, domain-agnostic: `ui/` (shadcn components), `api/` (http client), `lib/`, `hooks/`, `routing/` |
| **components** (47)| `src/components`  | ⚠️ Legacy/transitional page-section components (home, workspace, seo, history, text, shared) — *not* a standard FSD layer; being migrated into widgets/features |
| **config** (3)     | `src/config`     | Static config: `useCases.ts`, `searchableModels.ts`, `promo.ts`       |

> Note: `components/` predates the FSD migration. New work should go into `widgets`/`features`/`entities`.

### App composition (`src/app`)
- `main.tsx` → mounts `<App/>` into `#root`, imports global styles.
- `App.tsx` → `AppProviders` > `Layout` > `ErrorBoundary` > `AppRoutes`, plus global overlays
  (`OnboardingTour`, `CopyToastProvider`, `DailyCheckIn`, `CornerPromo`).
- `providers/AppProviders.tsx` → nests `ThemeProvider` > `AuthProvider` > `TooltipProvider` > `RouterProvider`.

### Routing (custom, `src/shared/routing/index.tsx`)
**No react-router.** A hand-rolled router backed by the History API + a custom `era2:navigation` event:
- Exports `RouterProvider`, `Link`, `Navigate`, `useLocation`, `useNavigate`, `useParams`.
- `src/app/router/index.tsx` holds a `Record<path, Component>` map. Unknown `/tools/*` paths fall
  through to `ToolPage` (dynamic, slug via `useParams`); everything else → `NotFound`.
- Routes include `/`, `/text`, `/design`, `/video`, `/audio`, `/agents`, `/studios`, `/toolkit`,
  `/history`, `/pricing`, `/auth`, and `/tools/{text,image,video,audio}-generation`, `/tools/nano-banana`, `/tools/agents`.

### Layout (`src/widgets/layout/ui/Layout.tsx`)
- `/auth` renders with **no chrome**. Otherwise: `Header` + conditional `Sidebar`.
- Sidebar shows only when **authed** AND on a `sidebarPages` route; `workspacePages` get full-width
  treatment. Includes a global SVG film-grain overlay (opacity varies by theme).

## Data layer & API conventions

**Backend is not yet live** — every API call has a `.catch()` fallback to local mock/static data,
flagged with `// TODO(backend): ...`. The app runs fully offline today.

### Shared HTTP client (`src/shared/api/http/`)
- `http-client.ts` → `createHttpClient()` / `httpClient` singleton. Methods: `get/post/put/patch/delete`.
  - Base URL from `NEXT_PUBLIC_API_URL` / `VITE_API_URL` (empty → relative paths).
  - GET requests are **deduped** in-flight via `request-cache.ts` (`RequestCache` keyed by `query-key.ts`).
  - Throws `ApiError` (`api-error.ts`) on non-2xx; auto JSON-encodes bodies (passes `FormData` through).
- `dto/` → shared `common.dto.ts`, `pagination.dto.ts` (`ApiListDto<T>` etc.).

### Per-slice API pattern (entities & data-features)
Each domain slice that talks to the backend uses a **4-file convention** under `api/`:

| File              | Role                                                            |
|-------------------|----------------------------------------------------------------|
| `*.api.ts`        | Endpoint functions calling `httpClient`, with mock fallbacks   |
| `*.dto.ts`        | Backend wire types (`snake_case`, suffixed `Dto`)              |
| `*.mapper.ts`     | `mapXDto()` — converts `snake_case` DTO → `camelCase` domain model |
| `index.ts`        | Barrel re-export                                               |

Domain (UI-facing) types live in the slice's `model/` folder and use `camelCase`.

### Entities (`src/entities/`)
`ai-model`, `assistant`, `content`, `gallery`, `generation`, `history`, `tool`.
- `ai-model` is the richest: `model/models.ts` (master `AIModel[]` list), plus `text-models.ts`,
  `image-models.ts`, `video-models.ts` provider data, and `ai-catalog.*` + `ai-model.*` API trios.
  Types: `ModelCategory = "text" | "image" | "video" | "audio"`, `AIModel`, `SubModel`, `*Provider`.
- `generation` holds `mock-generations.ts` + `placeholder-images.ts`; `history` holds `mock-history.ts`.

### Features (`src/features/`)
Capability slices, each with `index.ts` barrel; some have `ui/`, `model/`, and/or `api/`:
- `auth` — `AuthContext` (localStorage-backed: `era2_auth`, `era2_user`; mock `credits: 1000`), `RequireAuth`, `AuthCTALink`.
- `theme-switcher` — `ThemeContext` (light/dark).
- `generation` — `generate.api.ts` (creates generations, temporary fallback), `GenerationLoader`.
- `model-picker` — model selection dropdowns/pills (several UI variants).
- `command-palette` — cmdk-based ⌘K palette (`useCommandPalette`, `CommandPalette`).
- `billing`, `account`, `referral`, `rewards` — API slices (DTO/mapper/api).
- `onboarding` (`OnboardingTour`), `promo` (`CornerPromo`, `DailyCheckIn`, `PromoBanner`, `ReferralPopup`), `copy-toast`.

### Shared UI (`src/shared/ui/`)
Full shadcn/ui component set (button, dialog, sidebar, table, chart, command, etc.) configured via
`components.json` (style `new-york`, base color `slate`, css vars). Project-specific primitives live
in `shared/ui/era/` (`Chip`, `Eyebrow`, `ModelGlyph`, `StatusBadge`, `SegmentedToolbar`, etc.).
`shared/lib/`: `utils.ts` (`cn()` = clsx + tailwind-merge), `seo.ts` (`setPageMeta`). `shared/hooks/use-mobile.tsx`.

## Conventions & gotchas
- **Import via barrels** (`@/features/auth`, `@/entities/ai-model`), respecting FSD layer direction.
- **Locale is Russian** — UI strings, descriptions, and SEO copy are in `ru`. `index.html` is `lang="ru"`.
- **DTO = snake_case + `Dto` suffix; domain model = camelCase.** Always cross via a mapper.
- Backend calls must keep a **mock fallback** until endpoints exist (`TODO(backend)`).
- TypeScript is `strict` but `noUnusedLocals`/`noUnusedParameters` are **off**.
- No test framework is configured yet.

## Key files index
- Entry: `src/main.tsx`, `src/app/App.tsx`
- Providers: `src/app/providers/AppProviders.tsx`
- Router map: `src/app/router/index.tsx`; router impl: `src/shared/routing/index.tsx`
- Layout: `src/widgets/layout/ui/Layout.tsx`
- HTTP client: `src/shared/api/http/http-client.ts`
- Auth: `src/features/auth/model/AuthContext.tsx`
- Master model data: `src/entities/ai-model/model/models.ts`
- Build/config: `vite.config.ts`, `tsconfig.json`, `components.json`, `eslint.config.js`, `index.html`
