# AGENTS.md - Abould PM Engineering Handbook

This document is the single source of truth for how engineers and AI agents contribute to the **Abould PM** repository. It describes the project as it is and as it is meant to be maintained. Follow these rules over any outside convention.

---

## 1. Project Overview

**Abould PM** is an internal financial management and project management platform built for the **Abould agency**. It is a single-tenant production application used by the agency's own team.

- **What it does**: Manages clients, projects, income, expenses, invoices, and financial reports for Abould.
- **Who uses it**: Internal Abould staff only. It is not sold, multi-tenant, or public-facing.
- **Project goals**: Provide a single, reliable place to track the agency's money and work, with auditable financial records and PDF invoicing.
- **Project scope**: Dashboard, Clients, Projects, Income, Expenses, Invoices, Reports, Settings, and Authentication. Everything else is out of scope unless explicitly requested.

### Modules

| Module       | Purpose                                                        |
| ------------ | -------------------------------------------------------------- |
| Dashboard    | At-a-glance operational and financial summary                  |
| Clients      | Client records and contact data                                |
| Projects     | Agency projects linked to clients                              |
| Income       | Money received, tracked against projects                       |
| Expenses     | Money spent, tracked against projects                          |
| Invoices     | Invoice lifecycle and PDF generation                           |
| Reports      | Financial reporting and analytics                              |
| Settings     | Application configuration (currency, tax, defaults, etc.)      |
| Auth         | Sign-in, session, and role management via Firebase Auth        |

### Current status

The repository currently contains the application shell: routing, sidebar, shared UI infrastructure, and the feature skeleton. Feature directories (`features/<name>/{components,hooks,schemas,services,types}`) and the backend boundaries (`repositories/`, `services/`, `firebase/`, `query/`) are scaffolded. Firebase connectivity is implemented incrementally through the architecture in Section 3; business modules are introduced one at a time.

---

## 2. Technology Stack

Only the technologies below are used. Do not introduce frameworks or libraries outside this set without explicit approval.

### Frontend

- **Next.js 16** (App Router, Server Components by default)
- **React 19**
- **TypeScript** (strict mode)
- **Tailwind CSS v4**
- **shadcn/ui** (New York style, Radix/base-ui primitives)
- **TanStack Query** — data fetching, caching, mutations
- **TanStack Table** — data tables
- **TanStack Form** — forms
- **Recharts** — charts
- **Zod** — schema validation (shared between UI and data contracts)
- **nuqs** — URL search-param state

### Backend

- **Firebase Auth** — authentication
- **Firestore** — primary data store (simple CRUD)
- **Cloud Functions** — trusted business logic, financial operations
- **Cloud Storage** — files (invoice PDFs, attachments)

### Tooling

- **Bun** — package manager and scripts
- **oxlint** — linting
- **oxfmt** — formatting
- **Husky + lint-staged** — git hooks

### Command reference

```bash
bun install          # install dependencies
bun run dev          # development server (http://localhost:3000)
bun run build        # production build
bun run lint         # lint (oxlint)
bunx tsc --noEmit    # typecheck
bun run format       # format (oxfmt)
```

---

## 3. Architecture

Abould PM uses a strict layered architecture. Every piece of data flows through the same path:

```
Page
  ↓
Feature Component
  ↓
TanStack Query Hook
  ↓
Service Layer
  ↓
Repository Layer
  ↓
Firestore / Cloud Function
```

### Layer responsibilities

- **Page** (`src/app/**`): Composes features into a route. Renders the feature component. Never contains business logic or data access.
- **Feature Component** (`features/<name>/components`): UI for a module. Reads and writes data only through TanStack Query hooks. Never touches Firebase.
- **TanStack Query Hook** (`features/<name>/hooks` or `hooks/`): Owns query keys, fetches, and mutations. The only place components interact with services.
- **Service Layer** (`services/` or `features/<name>/services`): Orchestrates business workflows. Coordinates repositories and calls Cloud Functions. Contains no direct Firebase access beyond calling the repository or function.
- **Repository Layer** (`repositories/`): The **only** layer allowed to communicate with Firebase (Firestore, Auth, Storage). Each repository wraps one collection or backend concern.
- **Firestore / Cloud Function**: Storage and trusted business logic respectively (see Section 7).

### The rules in one line

**Pages and components never access Firebase. Repositories are the only layer that communicates with Firebase. Services orchestrate workflows. Cloud Functions own business logic. Firestore stores data.**

---

## 4. Folder Structure

```text
src/
├── app/                  # App Router: routes, layouts, pages (thin shells only)
│   └── dashboard/
│       ├── clients/
│       ├── projects/
│       ├── income/
│       ├── expenses/
│       ├── invoices/
│       ├── reports/
│       └── settings/
├── components/           # Shared UI: layout, ui, forms, themes, kbar, icons
├── config/               # Navigation and application configuration
├── constants/            # Shared domain constants
├── features/             # Domain modules (see Section 9)
│   ├── auth/
│   ├── clients/
│   ├── projects/
│   ├── income/
│   ├── expenses/
│   ├── invoices/
│   ├── reports/
│   ├── settings/
│   └── dashboard/
├── firebase/             # Firebase client/server initialization only
├── hooks/                # Shared, generic React hooks
├── lib/                  # Framework utilities (query-client, utils, format)
├── query/                # Shared query key factories and query options
├── repositories/         # Firebase persistence boundary (see Section 6)
├── services/             # Cross-cutting orchestration / business workflows
├── styles/               # Global styles and themes
├── types/                # Shared TypeScript types
└── utils/                # Shared, non-UI, framework-agnostic helpers
```

### Folder purposes

| Folder          | Purpose                                                                  |
| --------------- | ------------------------------------------------------------------------ |
| `features/`     | One folder per module. Feature-local code lives here, not in globals.     |
| `repositories/` | Persistence boundary. The only place Firebase SDK calls are allowed.      |
| `services/`     | Application orchestration: repositories + Cloud Functions + domain rules. |
| `firebase/`     | Firebase app initialization (admin vs client), never business logic.      |
| `components/`   | Shared, cross-feature UI. Feature-specific UI lives in the feature.       |
| `hooks/`        | Generic reusable hooks. Feature hooks live in the feature.                |
| `lib/`          | Framework-coupled utilities (query client, cn, formatters).               |
| `config/`       | Static configuration such as the navigation model.                        |
| `types/`        | Types shared across features. Feature types live in the feature.          |
| `utils/`        | Pure, framework-free helpers.                                             |

---

## 5. Engineering Principles

Non-negotiable architectural rules:

- **Never access Firebase directly from Pages.**
- **Never access Firebase directly from Components.**
- **Repositories own persistence.** All reads and writes to Firestore, Auth, and Storage go through a repository.
- **Services own orchestration.** Services sequence repository calls and Cloud Function calls into workflows.
- **Cloud Functions own business logic.** Financial calculations, PDF generation, and audit events run server-side.
- **Firestore stores data.** It does not compute. Derived values are never computed in the client.
- **Prefer composition over duplication.** Build behavior by composing existing pieces.
- **Prefer adapting existing abstractions over rewriting.** If a pattern exists, extend it rather than replacing it.
- **Feature-local by default.** Code for one module lives in that feature; promote to shared only when used by multiple features.
- **No mock layers.** Production workflows talk to real Firebase. Mock APIs are never introduced implicitly.

---

## 6. Firebase Guidelines

### Firestore

Used for **all application state that needs simple, reliable persistence** — records, lists, settings.

- Access via a repository (`repositories/*`). Repositories expose typed methods (e.g. `getClients()`, `createClient(data)`).
- Use Firestore for straightforward CRUD: clients, projects, invoices (metadata), settings.
- Server SDK (`firebase-admin`) in Cloud Functions and server contexts; client SDK only inside repositories that must run client-side.
- Firestore security rules enforce that only authenticated internal users can read/write.

Example repository method:

```ts
// repositories/clients.ts
export async function createClient(client: NewClient): Promise<Client> {
  const ref = await getFirestore().collection('clients').add(client);
  return { id: ref.id, ...client };
}
```

### Firebase Auth

Used for **identity only**.

- All access is gated behind Firebase Auth sessions.
- Route protection happens at the page/layout boundary.
- User identity is passed to Cloud Functions (via `context.auth`) for authorization and audit logging.
- Role/permission data lives in Firestore, not in Auth claims, unless a claim is strictly needed.

### Cloud Functions

Used for **anything that must be trusted, atomic, or computed** — financial operations, file generation, and anything requiring server-side integrity (see Section 7).

Example:

```ts
// functions/income.ts
export const createIncome = onCall(async (request) => {
  // verify auth, apply business rules, write ledger + audit entry
});
```

### Storage

Used for **binary files only** — generated invoice PDFs, uploads, attachments.

- Files are written server-side (Cloud Function) whenever possible so paths and metadata stay consistent with Firestore.
- The Firestore document stores the file's download path/URL; the bytes live in Storage.
- Never store files in Firestore documents.

---

## 7. Firestore vs Cloud Functions (Permanent Rule)

This split is an engineering rule, not a suggestion. When choosing where an operation lives:

### Firestore — simple CRUD

Use repositories for direct, low-risk persistence:

- **Create Client**
- **Update Client**
- **Read Projects**
- **Read Settings**
- **Update Settings**
- **Read Invoice metadata**

Criteria: single-document or simple list reads/writes, no cross-document integrity requirements, no computation.

### Cloud Functions — trusted business logic

Use Cloud Functions when the operation is financial, derived, atomic, or auditable:

- **Create Income** — validates, writes ledger, applies currency conversion, audits
- **Create Expense** — same trust requirements as income
- **Generate Invoice PDF** — computes totals and renders a PDF into Storage
- **Currency Conversion** — rate fetching and conversion must be server-side
- **Financial Reports** — aggregation and figures must be computed server-side, never in the client
- **Audit Logging** — audit events are written by functions, never by clients

Criteria: financial calculations, multi-document transactions, PDF/file generation, aggregation, or anything that must be tamper-proof.

**If an operation touches money, derived financial figures, or files, it is a Cloud Function.**

---

## 8. Feature Development Workflow

Every feature follows the same order. Do not skip steps.

```
Design Firestore model
  ↓
Design Zod schema
  ↓
Create Repository
  ↓
Create Service
  ↓
Create TanStack Query hooks
  ↓
Create UI
  ↓
Integrate page
```

1. **Design Firestore model** — collections, document shapes, indexes, and security rules before any code.
2. **Design Zod schema** — the single schema contract shared by the form and the data layer.
3. **Create Repository** — persistence methods for the new data, and only that data.
4. **Create Service** — orchestrate repository calls and any Cloud Function calls into workflows.
5. **Create TanStack Query hooks** — query options, query keys, and mutations for the feature.
6. **Create UI** — components that consume the hooks.
7. **Integrate page** — assemble the feature into the route under `src/app/dashboard/<name>/`.

---

## 9. Folder Conventions

Every feature is organized identically:

```text
features/
  clients/
    components/     # Feature-specific UI
    hooks/          # Feature-specific React Query hooks and logic
    schemas/        # Zod schemas (the data contract)
    services/       # Feature-specific orchestration
    types/          # Feature-specific TypeScript types
```

| Folder        | Purpose                                                                           |
| ------------- | --------------------------------------------------------------------------------- |
| `components/` | UI for the module. Consumes feature hooks; never accesses repositories directly.   |
| `hooks/`      | TanStack Query options, query keys, mutations. The only bridge between UI and data.|
| `schemas/`    | Zod schemas used by forms and validated by the data layer.                         |
| `services/`   | Workflow orchestration for the module; may call repositories and Cloud Functions.  |
| `types/`      | Types specific to the module; shared types go in `src/types`.                      |

Cross-feature concerns (shared query keys, cross-cutting services) live in `query/`, `services/`, and `repositories/` respectively.

---

## 10. React Query Conventions

Conventions only — follow these without reimplementing the mechanics.

- **Query keys**: hierarchical key factories per feature. Keys are structured (`all`, `list`, `detail`) so invalidations target the right scope. Do not inline bare string keys.
- **Server prefetch**: pages/layouts prefetch with the query options and hydrate via `HydrationBoundary` + `dehydrate`. Fire-and-forget prefetch is the standard pattern.
- **Client fetch**: components use `useSuspenseQuery` so prefetched data streams in via Suspense. Wrap client components in `<Suspense fallback={...}>` for subsequent client-side navigations.
- **Mutations**: use `useMutation`. On success, invalidate the affected query keys through the key factory — never manually reset caches.
- **Invalidation**: invalidate the narrowest key that covers the changed data.
- **Caching**: rely on query options (`staleTime`) for freshness. Do not hand-roll cache management.
- **Optimistic updates**: allowed for low-risk UI feedback, but **never** for financial values — those are always the server's answer and must not be assumed on the client.
- **Loading**: handled by Suspense fallbacks. Do not build per-component loading branches for queries.
- **Error handling**: errors are surfaced through Query error states and toast notifications at the mutation site. Financial failures must not be silently swallowed.

---

## 11. Forms & Validation

- **TanStack Form** via `useAppForm` is the only form system. Never hand-roll form state with `useState`.
- **Zod schemas** are the single source of truth: the same schema drives form validation, request payloads, and repository contracts.
- **Validation flow**: field-level validation from the schema; submit only after schema validation passes; the service layer re-validates before writing.
- **Shared schemas**: schemas live in `features/<name>/schemas`. Cross-feature schemas live in `query/` or `lib/` only when truly shared.
- **Field components**: use the field components in `components/forms/fields` (text, select, textarea, switch, radio, checkbox, slider, file-upload). Compose them; do not rebuild field primitives.
- Stateful logic inside field render props is not allowed — extract stateful pieces into dedicated components.

---

## 12. UI Conventions

- **Page headers**: always use `PageContainer` (`pageTitle`, `pageDescription`, `pageHeaderAction`). Never import `<Heading>` directly in pages.
- **Icons**: all icons come from `@/components/icons` via the `Icons` object. Never import from `@tabler/icons-react` directly. Register new icons in `icons.tsx` before use.
- **`cn()`**: always use `cn()` for className merging. Never concatenate class strings manually.
- **Button loading**: use `<Button isLoading={isPending}>`. Form `SubmitButton` handles loading automatically.
- **Forms**: use the shared form components and field components above.
- **Server components by default**: pages are server components unless they need browser APIs or React hooks; add `'use client'` only when required.
- **Data tables**: use TanStack Table with the shared data-table infrastructure and column definitions in feature components.
- Do not modify files under `src/components/ui/` directly — extend or compose them instead.

---

## 13. TypeScript & Code Style

- **Strict mode** is enabled. Avoid `any`; prefer explicit types.
- **Import alias**: use `@/*` for imports from `src`.
- **Function components**: use function declarations (`function Component() {}`); props interfaces named `{ComponentName}Props`.
- **Prefer `interface`** for object definitions.
- **Explicit return types** on public functions and exported helpers.
- **Formatting** (oxfmt): single quotes, JSX single quotes, semicolons, no trailing commas, 2-space indentation, `arrowParens: always`.
- No `console.log` left in committed code; prefer structured logging where needed.

---

## 14. AI Agent Instructions

These instructions take priority over everything else. Before you touch this repository, internalize the following:

- **Never bypass the Repository layer.** No Firebase SDK call from a page, component, or hook. Persistence goes through `repositories/`.
- **Never calculate financial values in React.** Money, totals, conversions, and report figures are computed by Cloud Functions and read back. The client renders, it does not compute.
- **Never duplicate Firebase logic.** One repository per concern; reuse it instead of writing a second access path.
- **Never introduce mock APIs unless explicitly requested.** Production data flows go to real Firebase.
- **Never create placeholder business logic.** Stubbed `TODO` business rules are not acceptable in financial paths.
- **Reuse existing abstractions before creating new ones.** If a hook, field component, or query pattern exists, use it.
- **Prefer feature-local code over global utilities.** Keep code in the feature until a real second consumer exists.
- **Follow the Section 8 workflow** when building a feature — never start at the UI.
- **Respect the Firestore vs Cloud Functions rule (Section 7).** Ask before putting financial logic on the client.
- **Keep commits small and focused.** One concern per commit.
- **Keep the project compiling after every change.**
- **Always validate before considering work complete:**
  1. `bunx tsc --noEmit` — typecheck
  2. `bun run lint` — lint
  3. `bun run build` — build

If any of the three fails, the work is not done.

---

## 15. Things Intentionally NOT Used

These technologies are deliberately excluded. Do not reintroduce them:

- **Clerk** — authentication is Firebase Auth.
- **SaaS organizations / multi-tenancy** — Abould PM is a single internal tenant.
- **Billing systems** — there is no billing, plan, or subscription concept.
- **Mock APIs** — no mock data stores or mock service layers.
- **Generic CRUD generators** — repositories and services are hand-written per domain.
- **Starter dashboard concepts** (products, user-management, kanban, chat) — do not reintroduce starter modules into the navigation or features.

If you are tempted to add any of the above, it is a sign the solution is copying the starter template instead of serving Abould PM.

---

## Quick Rules Card

- Pages/components → never Firebase.
- Repositories → only Firebase access, typed methods.
- Services → orchestration.
- Cloud Functions → money, files, aggregation, audit.
- Firestore → simple CRUD.
- Schemas → single source of truth (Zod).
- Icons → `Icons` from `@/components/icons`.
- Validation → `tsc --noEmit`, `lint`, `build`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
