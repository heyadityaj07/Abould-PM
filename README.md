<p align='center'>
  <img src='./public/abould-logo.svg' alt='Abould logo' width='180' />
</p>

# Abould PM

Abould PM is an internal financial and project management platform for the Abould agency. It centralizes clients, projects, income, expenses, invoices, reports, settings, and authentication in one internal application.

The application is built with Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Query, TanStack Table, TanStack Form, Zod, Recharts, and Firebase.

## Current status

The repository currently contains the application shell, shared UI infrastructure, route structure, and the boundaries for future Firebase-backed business modules.

The available dashboard destinations are:

- Dashboard
- Clients
- Projects
- Income
- Expenses
- Invoices
- Reports
- Settings

These routes currently display a minimal shell state. Firebase initialization, authentication, repositories, services, queries, CRUD workflows, and financial business logic are intentionally not implemented yet.

## Architecture

Abould PM does not use a REST API, Express server, or generic API client. Data flows through the following application layers:

```text
Page
  ↓
Feature component
  ↓
TanStack Query hook
  ↓
Service
  ↓
Repository
  ↓
Firestore or Cloud Function
```

Layer responsibilities:

- Pages compose routes and features. They do not contain business logic or persistence access.
- Feature components provide module-specific UI and consume query hooks.
- TanStack Query owns query keys, fetching, caching, mutations, and invalidation.
- Services orchestrate workflows and coordinate repositories with Cloud Functions.
- Repositories are the only application layer that communicates with Firebase.
- Cloud Functions own trusted financial calculations, aggregation, audit logging, and file generation.
- Firestore stores simple application data and persisted facts.

## Project structure

```text
src/
├── app/                  # Next.js App Router routes and layouts
│   └── dashboard/        # Dashboard, clients, projects, income, expenses,
│                         # invoices, reports, and settings routes
├── components/           # Shared UI, layout, forms, themes, and table components
├── config/               # Navigation and application configuration
├── constants/            # Shared domain constants
├── features/             # Domain modules
│   ├── auth/
│   ├── clients/
│   ├── dashboard/
│   ├── expenses/
│   ├── income/
│   ├── invoices/
│   ├── projects/
│   ├── reports/
│   └── settings/
├── hooks/                # Shared, generic React hooks
├── lib/                  # Framework utilities and shared infrastructure
│   └── firebase/         # Firebase client boundary
├── query/                # Shared query-key and query-option boundary
├── repositories/         # Firebase persistence boundary
├── services/             # Application workflow boundary
├── styles/               # Global styles and themes
├── types/                # Shared TypeScript types
└── utils/                # Shared framework-agnostic utilities

functions/
└── src/
    └── index.ts          # Cloud Functions entry point
```

Each feature is organized using the same structure:

```text
features/<name>/
├── components/           # Feature-specific UI
├── hooks/                # Feature-specific TanStack Query hooks
├── schemas/              # Zod contracts and form validation
├── services/             # Feature-specific orchestration
└── types/                # Feature-specific TypeScript types
```

## Firebase boundary

Firebase infrastructure is isolated under `src/lib/firebase/`:

```text
src/lib/firebase/
├── client.ts             # Firebase client initialization boundary
├── auth.ts               # Authentication helpers
├── db.ts                 # Firestore helpers
├── functions.ts          # Callable Cloud Function boundary
└── index.ts              # Public Firebase exports
```

These files define the infrastructure boundary only. Business logic belongs in repositories, services, or Cloud Functions according to the architecture above.

Firebase responsibilities are divided as follows:

- Firebase Auth handles identity and sessions.
- Firestore stores simple application data.
- Cloud Functions handle trusted, atomic, computed, or auditable operations.
- Cloud Storage stores generated files and attachments.

## Development

Install dependencies with Bun:

```bash
bun install
```

Start the development server:

```bash
bun run dev
```

Run validation:

```bash
bunx tsc --noEmit
bun run lint
bun run build
```

## Engineering rules

- Do not introduce a REST, Express, or generic API abstraction.
- Pages and components must not access Firebase directly.
- Repositories are the only Firebase persistence boundary.
- Services orchestrate workflows; they do not replace repositories.
- Financial calculations, reports, invoice generation, currency conversion, and audit logging run in Cloud Functions.
- The client renders server-authoritative financial values and never calculates them independently.
- Zod schemas are the shared contracts for forms and data boundaries.
- Reuse shared UI and form infrastructure before creating new abstractions.
- Keep feature code inside its feature until it has a genuine cross-feature consumer.

See [`AGENTS.md`](AGENTS.md) and [`docs/engineering/`](docs/engineering/) for the complete engineering handbook and domain specifications.
