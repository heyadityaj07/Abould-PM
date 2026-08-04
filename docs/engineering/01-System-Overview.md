# 01 — System Overview

## Purpose

Abould PM is an internal business management platform designed to replace fragmented operational workflows currently managed through spreadsheets, Word documents, emails, and manual bookkeeping.

The platform centralizes financial management, client management, project tracking, invoicing, and reporting into a single application that emphasizes correctness, maintainability, and operational efficiency.

Unlike customer-facing SaaS products, Abould PM is an internal administrative system where data integrity, financial accuracy, and auditability take precedence over rapid feature iteration.

---

# Product Vision

The application revolves around a simple business hierarchy.

```text
Client
    │
    ▼
Projects
    │
    ├─────────────┐
    ▼             ▼
Income        Expenses
    │             │
    └──────┬──────┘
           ▼
      Financial Reports
           │
           ▼
        Invoices
```

Every financial record belongs to a client and, where applicable, a project.

This hierarchy provides complete traceability from financial reports back to their originating business activities.

---

# System Context

The application consists of a modern React frontend backed by Firebase services.

```text
                Administrators
                      │
                      ▼
             Next.js Web Application
                      │
        ┌─────────────┴─────────────┐
        ▼                           ▼
   Firebase Auth             Cloud Functions
        │                           │
        └─────────────┬─────────────┘
                      ▼
                 Firestore
                      │
                      ▼
              Firebase Storage
```

Each Firebase service has a dedicated responsibility.

| Service                 | Responsibility                                |
| ----------------------- | --------------------------------------------- |
| Firebase Authentication | Administrator authentication                  |
| Firestore               | Primary application database                  |
| Cloud Functions         | Trusted backend business logic                |
| Firebase Storage        | File storage (invoices, attachments, exports) |

---

# High-Level Architecture

The frontend follows a layered architecture.

```text
Pages

↓

Features

↓

TanStack Query

↓

Services

↓

Repositories

↓

Firebase
```

Each layer has a single responsibility.

| Layer          | Responsibility            |
| -------------- | ------------------------- |
| Pages          | Route composition         |
| Features       | Business UI               |
| TanStack Query | Data fetching and caching |
| Services       | Business workflows        |
| Repositories   | Data persistence          |
| Firebase       | Infrastructure            |

This separation ensures that business logic remains independent from Firebase implementation details.

---

# Module Overview

The system is organized into independent business modules.

| Module    | Responsibility              |
| --------- | --------------------------- |
| Dashboard | Financial overview and KPIs |
| Clients   | Client lifecycle management |
| Projects  | Client project management   |
| Income    | Revenue tracking            |
| Expenses  | Expense tracking            |
| Invoices  | Invoice generation          |
| Reports   | Financial analytics         |
| Settings  | System configuration        |

Each module owns its own UI, business logic, queries, and persistence layer.

Cross-module communication occurs only through shared domain services.

---

# Data Flow

The application follows a predictable request lifecycle.

## Read Flow

```text
User

↓

UI

↓

TanStack Query

↓

Service

↓

Repository

↓

Firestore
```

---

## Write Flow

```text
User

↓

Form Validation (Zod)

↓

Service

↓

Cloud Function (if required)

↓

Repository

↓

Firestore

↓

TanStack Query Cache Invalidation

↓

UI Refresh
```

Business-critical financial calculations are never performed directly by UI components.

---

# Backend Responsibilities

The backend is intentionally lightweight.

## Firestore

Responsible for:

- Application data
- Relationships
- Querying
- Transactions

---

## Cloud Functions

Responsible for trusted operations such as:

- Invoice generation
- Currency conversion
- Financial calculations
- Email delivery
- Audit logging
- Future scheduled jobs

Client applications never become the source of truth for financial computations.

---

## Firebase Authentication

Responsible for:

- Administrator login
- Session management
- Identity verification

---

## Firebase Storage

Responsible for storing:

- Generated invoices
- Exported reports
- Uploaded assets
- Future document attachments

---

# Frontend Responsibilities

The frontend is responsible for presentation, interaction, and user experience.

It should never contain business rules that affect financial correctness.

Primary responsibilities include:

- Rendering UI
- Form validation
- Local state
- Navigation
- Optimistic UI where appropriate
- Query caching

---

# Non-Functional Requirements

The platform is designed around the following engineering qualities.

## Financial Correctness

Financial data must always remain internally consistent.

---

## Maintainability

Features should be modular and independently evolvable.

---

## Auditability

Important financial operations should be traceable.

---

## Scalability

The architecture should comfortably support future business modules.

---

## Performance

Pages should minimize unnecessary Firestore reads and network requests.

---

## Security

Sensitive operations must execute through trusted backend services.

---

## Accessibility

Administrative interfaces should remain keyboard accessible and compliant with modern accessibility standards.

---

# Design Principles

The following principles guide architectural decisions throughout the project.

## 1. Simple things stay simple.

Basic CRUD operations should remain straightforward.

---

## 2. Money is never trusted to the client.

Financial calculations belong to trusted backend services.

---

## 3. The UI renders.

The UI presents information.

It does not calculate business-critical values.

---

## 4. Firebase is an implementation detail.

Repositories isolate Firebase from the rest of the application.

Changing infrastructure should not require rewriting business logic.

---

## 5. Every feature follows the same architecture.

Consistency is preferred over cleverness.

Every module follows the same structure and conventions.

---

## 6. Shared abstractions are reused.

Reusable components belong in shared libraries.

Business-specific implementations remain within their respective modules.

---

# Future Engineering Documents

This document serves as the entry point for the engineering specification.

The remaining documents build upon the concepts introduced here.

1. Firestore Data Model
2. Authentication Architecture
3. Cloud Functions Architecture
4. Query Strategy
5. Security Rules
6. Frontend Architecture
7. State Management
8. Deployment Strategy
9. Monitoring & Logging
10. Testing Strategy
