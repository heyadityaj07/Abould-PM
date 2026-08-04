# Abould PM

Abould PM is an internal financial and project management platform for Abould.

The application is being built with Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Query, TanStack Table, TanStack Form, Zod, and Recharts. Firebase will provide the future backend through Auth, Firestore, Cloud Functions, and Storage.

## Current status

The repository currently contains the application shell and shared frontend infrastructure. Business modules are intentionally being introduced incrementally.

Available shell destinations:

- Dashboard
- Clients
- Projects
- Income
- Expenses
- Invoices
- Reports
- Settings

These destinations currently display a minimal Coming Soon state. Firebase, authentication, CRUD, and business workflows are not implemented yet.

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
bun run build
```

## Project structure

```text
src/
├── app/              # App Router routes and layouts
├── components/       # Shared UI, layout, theme, and form components
├── config/            # Navigation and application configuration
├── features/         # Domain feature modules
├── firebase/         # Reserved Firebase boundary
├── hooks/            # Shared React hooks
├── lib/              # Shared libraries and query utilities
├── query/            # Reserved shared query boundary
├── repositories/     # Reserved persistence boundary
├── services/         # Reserved application service boundary
├── styles/           # Global styles and themes
├── types/            # Shared TypeScript types
└── utils/            # Shared non-UI utilities
```

## Engineering boundaries

- Pages and components must not import Firebase directly.
- Repositories will be the only layer that communicates with Firebase.
- Services will own application orchestration.
- Cloud Functions will own trusted business logic.
- Firestore will handle simple persistence operations.
- Shared UI infrastructure should be reused before new abstractions are created.
