# 02 — Firestore Data Model

## Purpose

This document defines the logical data model for Abould PM.

It acts as the contract between the business domain and the implementation.

It does **not** describe repositories, Cloud Functions, or Firestore SDK implementation. Instead, it defines:

- Business entities
- Relationships
- Persistence strategy
- Financial data strategy
- Audit strategy
- Collection boundaries
- Future scalability considerations

This document should be reviewed before implementing any backend feature.

---

# 1. Goals

The persistence layer has been designed around the following goals.

## Financial Correctness

Financial records must always represent the exact state of the business at the time they were created.

Historical transactions must never change due to future configuration or exchange rate updates.

---

## Simplicity

The data model should remain understandable.

Collections should represent business entities directly.

Avoid unnecessary nesting or abstraction.

---

## Maintainability

Each business entity should have a clearly defined ownership and lifecycle.

Future modules should integrate without requiring schema redesign.

---

## Auditability

Important business operations should always be attributable to a user.

Changes to financial data should remain traceable.

---

## Scalability

The schema should comfortably support:

- Additional currencies
- Additional revenue sources
- Employee management
- Payroll
- Attachments
- Multiple tax systems
- Recurring invoices

without requiring structural redesign.

---

## Historical Correctness

Values used to create financial records should be stored permanently.

The application should never recompute historical financial values using current settings.

---

# 2. Design Principles

The following principles guide every persistence decision.

---

## Financial data is immutable.

Money-related records should never silently change.

Corrections should be represented by updates with audit history or future adjustment entries—not by recalculating history.

---

## Historical records are never recomputed.

Exchange rates, taxes, and totals stored on a document represent the exact values used when that record was created.

Future configuration changes must not affect historical documents.

---

## Firestore stores facts.

Firestore documents represent facts.

They should not store temporary UI state or redundant calculated dashboard values.

---

## Business logic belongs to Cloud Functions.

Financial calculations, invoice generation, currency conversion, and other trusted operations execute server-side.

The client only submits input.

---

## Relationships use document IDs.

Collections remain independent.

Relationships are expressed using document IDs rather than nested collections wherever possible.

---

## Explicit fields over hidden behaviour.

A document should clearly describe its state.

Avoid deriving important business meaning from missing fields.

---

## Server timestamps only.

All persisted timestamps use Firebase Server Timestamp.

Client device time is never trusted.

---

## Never hard delete financial records.

Financial records are archived rather than permanently removed.

This preserves historical accuracy and auditability.

---

# 3. Business Domain

The application models the business around a small set of core entities.

Each entity represents a real-world business concept and owns its own lifecycle.

The system intentionally avoids combining multiple business concepts into a single document, making the domain easier to understand, maintain, and evolve.

---

## User

Represents an authenticated administrator who can access Abould PM.

Users are responsible for creating, updating, approving, and managing business records.

A User does not own business data but acts upon it.

### Responsibilities

- Authenticate into the system
- Create and manage clients
- Create and manage projects
- Record income
- Record expenses
- Generate invoices
- Configure application settings

---

## Client

Represents an organization or individual that Abould performs work for.

The Client is the root business entity within the system.

Every Project belongs to a Client.

Every financial record should always be traceable back to a Client.

### Responsibilities

- Stores client information
- Stores billing details
- Owns one or more Projects
- Owns financial history
- Acts as the reporting boundary

---

## Project

Represents a unit of work performed for a Client.

Projects organize operational work and financial records.

Projects make reporting easier by grouping income, expenses, and invoices around a business engagement.

### Responsibilities

- Belongs to exactly one Client
- Groups financial activity
- Tracks project lifecycle
- Provides reporting granularity

⚠ **Business Assumption**

Projects are assumed to be optional for certain financial records (for example, direct consulting income or retainers).

This assumption should be validated with stakeholders.

---

## Income

Represents money received by the agency.

Income records represent completed financial events.

Each record permanently stores the exact financial values used at creation.

Income documents never derive historical values dynamically.

### Responsibilities

- Record revenue
- Store original currency
- Store converted currency
- Store exchange rate used
- Store tax information
- Contribute to reports

---

## Expense

Represents money spent by the agency.

Expenses are categorized for reporting purposes.

Expenses may optionally belong to a Project.

### Responsibilities

- Record outgoing payments
- Categorize spending
- Support profitability calculations
- Support reporting

⚠ **Business Assumption**

Some operational expenses may not belong to a Project.

This should be confirmed.

---

## Expense Category

Represents a configurable expense classification.

Examples include

- Software
- Salary
- Marketing
- Rent
- Utilities
- Travel

Categories remain configurable rather than hardcoded.

---

## Invoice

Represents a financial document sent to a Client.

Invoices summarize billable work.

Invoices should remain immutable after being finalized except through explicit revision workflows.

### Responsibilities

- Bill clients
- Track invoice lifecycle
- Generate PDF
- Track payment status

⚠ **Business Assumption**

One Invoice is assumed to belong to a single Client.

Whether it can span multiple Projects requires business validation.

---

## Invoice Line Item

Represents an individual billable entry within an Invoice.

Keeping line items separate improves flexibility for future billing models.

### Responsibilities

- Store description
- Store quantity
- Store rate
- Store tax
- Calculate subtotal

---

## Settings

Represents global application configuration.

Settings affect application behaviour but should never rewrite historical financial records.

Examples include

- Default currency
- Invoice numbering
- Exchange rate metadata
- Revenue sources
- Expense categories
- Tax defaults

---

## Audit Log

Represents an immutable record of important business actions.

Audit Logs are append-only.

They provide traceability for financial operations.

Examples

- Client created
- Income edited
- Expense deleted
- Invoice generated
- Settings changed

---

# 4. Entity Relationships

The following diagram represents the current logical business model.

```text
User
 │
 ├─────────────────────────────────────────────┐
 │                                             │
 ▼                                             ▼
Clients                                   Settings
 │
 │ 1
 │
 ├────────────── N ────────────────┐
 ▼                                ▼
Projects                      Invoices
 │                                │
 │                                │
 │                                └──────────────┐
 │                                               │
 │                                               ▼
 │                                        Invoice Items
 │
 ├───────────────┐
 ▼               ▼
Income       Expenses
 │               │
 └──────┬────────┘
        ▼
   Financial Reports
```

---

## Relationship Summary

| Parent           | Child         | Cardinality |
| ---------------- | ------------- | ----------- |
| User             | Audit Logs    | 1 : N       |
| Client           | Projects      | 1 : N       |
| Client           | Income        | 1 : N       |
| Client           | Expenses      | 1 : N       |
| Client           | Invoices      | 1 : N       |
| Project          | Income        | 1 : N       |
| Project          | Expenses      | 1 : N       |
| Invoice          | Invoice Items | 1 : N       |
| Expense Category | Expenses      | 1 : N       |

---

## Business Assumptions

The following assumptions require stakeholder validation.

### ⚠ Income → Project

Income is assumed to optionally reference a Project.

Client reference is mandatory.

---

### ⚠ Expense → Project

Expenses are assumed to optionally reference a Project.

General operational expenses may not belong to a project.

---

### ⚠ Invoice → Project

Invoices are assumed to optionally reference a Project while always belonging to a Client.

---

### ⚠ Invoice Items

Invoice Items are assumed to exist independently rather than being embedded.

This improves future flexibility for revisions, analytics, and reporting.

---

# Entity Lifecycles

## Client

```text
Active
   │
   ▼
Archived
```

Clients are never permanently deleted.

---

## Project

```text
Draft

↓

Active

↓

On Hold

↓

Completed

↓

Archived
```

---

## Income

```text
Recorded

↓

Verified (Future)

↓

Archived
```

---

## Expense

```text
Recorded

↓

Verified (Future)

↓

Archived
```

---

## Invoice

```text
Draft

↓

Generated

↓

Sent

↓

Paid

↓

Archived
```

Future revisions should create new versions rather than rewriting historical invoices.

# 5. Collection Strategy

## Overview

The persistence layer follows a **flat collection architecture**.

Each major business entity is represented as an independent top-level Firestore collection.

Relationships between entities are maintained through document ID references rather than deeply nested collections.

This approach prioritizes:

- Simpler query patterns
- Easier reporting
- Better scalability
- Easier Cloud Function implementation
- Reduced coupling between entities
- Lower migration complexity

---

## Top-Level Collections

The following collections are proposed.

| Collection        | Purpose                          |
| ----------------- | -------------------------------- |
| users             | Internal administrators          |
| clients           | Client records                   |
| projects          | Client projects                  |
| income            | Revenue records                  |
| expenses          | Expense records                  |
| invoices          | Invoice metadata                 |
| invoiceItems      | Invoice line items               |
| expenseCategories | Configurable expense categories  |
| revenueSources    | Configurable revenue sources     |
| settings          | Global application configuration |
| system            | Internal application metadata    |
| auditLogs         | Immutable audit trail            |

---

## Why Top-Level Collections?

Firestore is optimized for querying collections.

Deep nesting makes querying across business entities significantly harder.

For example:

Instead of

```text
clients/
    clientId/
        projects/
            projectId/
                income/
```

the application can directly query

```text
income
```

using

```text
clientId

projectId

date

status
```

This greatly simplifies:

- Reports
- Dashboard calculations
- Financial summaries
- Date filtering
- Cloud Functions
- Composite indexes

---

## Relationship Strategy

Relationships are maintained using document IDs.

Example

```text
Project

clientId

↓

Client
```

```text
Income

clientId

projectId

↓

Client

↓

Project
```

Collections remain logically related but physically independent.

Relationships are expressed through document IDs rather than Firestore document hierarchy.

Instead,

documents reference each other explicitly.

---

## Why ID References?

Using IDs provides several advantages.

### Independent Queries

Income can be queried without first loading a Client document.

---

### Better Reporting

Dashboard reports frequently aggregate data across many Clients and Projects.

Flat collections make these queries straightforward.

---

### Lower Coupling

Deleting, archiving, or migrating one collection does not affect Firestore paths.

---

### Easier Cloud Functions

Financial operations often involve multiple business entities.

Flat collections simplify transactions.

---

## Denormalization Strategy

Firestore encourages selective denormalization.

The application should duplicate **stable display fields** when it improves performance.

Examples include:

- Client Name
- Project Name
- Invoice Number

The duplicated values exist only for display and reporting.

The source of truth always remains the referenced document.

---

## Data Duplication Rules

The following information may be duplicated.

| Field                 | Reason                    |
| --------------------- | ------------------------- |
| Client Name           | Faster reporting          |
| Project Name          | Easier table rendering    |
| Invoice Number        | Human-readable references |
| Expense Category Name | Historical consistency    |

The following information must **never** be duplicated.

- Tax calculations
- Exchange rates
- Financial totals
- Billing addresses
- Client contact information

These values should always be read from their authoritative source unless intentionally snapshotted for historical correctness.

---

## Collection Ownership

Each collection owns only its own lifecycle.

Example

Client

↓

owns

- Client information

Project

↓

owns

- Project information

Income

↓

owns

- Revenue information

Invoices

↓

own

- Billing information

No collection is responsible for updating another collection directly.

Cross-collection workflows are coordinated by Cloud Functions and Services.

---

## Collection Naming Conventions

Collection names follow the following conventions.

- lowercase
- plural
- camelCase avoided
- descriptive
- stable

Examples

```text
clients

projects

income

expenses

invoices

invoiceItems

expenseCategories

settings

system

auditLogs
```

Collection names should never include version numbers or implementation details.

---

## Engineering Decisions

### ✅ Top-Level Collections

Chosen for scalability, reporting, and maintainability.

---

### ✅ Document References by ID

Chosen for loose coupling and predictable relationships.

---

### ✅ Selective Denormalization

Only stable display values may be duplicated.

Business-critical values remain in a single source of truth.

---

### ✅ Flat Firestore Structure

The persistence layer optimizes for business queries rather than document hierarchy.

# 6. Firestore Collections

This section defines the logical schema for every Firestore collection.

The schemas describe the business contract rather than Firebase implementation details.

Data types are intentionally generic and should later be mapped to appropriate Firestore types during implementation.

---

# users

## Purpose

Stores authenticated administrators who can access Abould PM.

This collection extends Firebase Authentication with application-specific information.

Authentication remains the responsibility of Firebase Auth.

This collection stores business-specific user metadata.

---

## Document Schema

| Field     | Required | Description                         |
| --------- | -------- | ----------------------------------- |
| id        | Yes      | User ID (matches Firebase Auth UID) |
| fullName  | Yes      | User's display name                 |
| email     | Yes      | Email address                       |
| role      | Yes      | User role                           |
| isActive  | Yes      | Whether login is allowed            |
| createdAt | Yes      | Creation timestamp                  |
| updatedAt | Yes      | Last update timestamp               |
| createdBy | No       | User who created this account       |
| updatedBy | No       | Last user who modified this account |

---

## Status

Active

Inactive

Archived (Future)

---

## Notes

The User document is an extension of Firebase Authentication.

Passwords are never stored inside Firestore.

Current supported roles are:

- SuperAdmin
- Admin

Additional roles may be introduced in the future as business requirements evolve.

---

# clients

## Purpose

Represents organizations or individuals that Abould performs work for.

Clients are the root business entity.

---

## Document Schema

| Field             | Required | Description              |
| ----------------- | -------- | ------------------------ |
| id                | Yes      | Client ID                |
| name              | Yes      | Primary contact name     |
| companyName       | Yes      | Company name             |
| email             | Yes      | Contact email            |
| phone             | No       | Contact number           |
| billingAddress    | No       | Billing address          |
| taxId             | No       | Tax identifier           |
| preferredCurrency | Yes      | Default billing currency |
| notes             | No       | Internal notes           |
| status            | Yes      | Client lifecycle         |
| createdAt         | Yes      | Created timestamp        |
| updatedAt         | Yes      | Updated timestamp        |
| createdBy         | Yes      | User who created client  |
| updatedBy         | No       | Last modifying user      |
| archivedAt        | No       | Archive timestamp        |
| archivedBy        | No       | User who archived client |

---

## Status

Active

Inactive

Archived

---

## Notes

Clients are never permanently deleted.

Historical financial records should always remain linked.

---

# projects

## Purpose

Represents a business engagement performed for a Client.

---

## Document Schema

| Field       | Required | Description          |
| ----------- | -------- | -------------------- |
| id          | Yes      | Project ID           |
| clientId    | Yes      | Owning Client        |
| name        | Yes      | Project name         |
| description | No       | Internal description |
| status      | Yes      | Lifecycle state      |
| startDate   | No       | Planned start        |
| endDate     | No       | Planned completion   |
| currency    | Yes      | Working currency     |
| notes       | No       | Internal notes       |
| createdAt   | Yes      | Created timestamp    |
| updatedAt   | Yes      | Updated timestamp    |
| createdBy   | Yes      | Creator              |
| updatedBy   | No       | Last modifier        |
| archivedAt  | No       | Archive timestamp    |
| archivedBy  | No       | User who archived    |

---

## Status

Draft

Active

On Hold

Completed

Cancelled

Archived

---

⚠ Business Assumption

Projects are assumed to belong to exactly one Client.

---

# income

## Purpose

Represents money received by the business.

Income records are immutable snapshots of financial events.

---

## Document Schema

| Field             | Required | Description                |
| ----------------- | -------- | -------------------------- |
| id                | Yes      | Income ID                  |
| clientId          | Yes      | Associated Client          |
| projectId         | No       | Associated Project         |
| revenueSourceId   | Yes      | Revenue source             |
| originalCurrency  | Yes      | Currency received          |
| originalAmount    | Yes      | Original amount            |
| exchangeRate      | Yes      | Exchange rate used         |
| convertedCurrency | Yes      | System currency            |
| convertedAmount   | Yes      | Converted amount           |
| taxAmount         | Yes      | Tax calculated at creation |
| grossAmount       | Yes      | Gross revenue              |
| netAmount         | Yes      | Net revenue                |
| transactionDate   | Yes      | Income date                |
| notes             | No       | Internal notes             |
| status            | Yes      | Lifecycle                  |
| createdAt         | Yes      | Created timestamp          |
| updatedAt         | Yes      | Updated timestamp          |
| createdBy         | Yes      | Creator                    |
| updatedBy         | No       | Last modifier              |

---

## Status

Recorded

Verified (Future)

Archived

---

## Engineering Notes

Exchange rates stored on this document never change.

Historical values remain immutable.

---

# expenses

## Purpose

Represents outgoing business expenditure.

---

## Document Schema

| Field              | Required | Description                |
| ------------------ | -------- | -------------------------- |
| id                 | Yes      | Expense ID                 |
| clientId           | Yes      | Related Client             |
| projectId          | No       | Related Project            |
| expenseCategoryId  | Yes      | Expense category           |
| originalCurrency   | Yes      | Original currency          |
| originalAmount     | Yes      | Amount paid                |
| exchangeRate       | Yes      | Exchange rate used         |
| convertedAmount    | Yes      | System currency value      |
| recipient          | No       | Salary recipient or vendor |
| expenseDate        | Yes      | Expense date               |
| notes              | No       | Internal notes             |
| status             | Yes      | Lifecycle                  |
| createdAt          | Yes      | Created timestamp          |
| updatedAt          | Yes      | Updated timestamp          |
| createdBy          | Yes      | Creator                    |
| updatedBy          | No       | Last modifier              |

---

## Status

Recorded

Verified (Future)

Archived

---

⚠ Business Assumption

General business expenses may not belong to a Project.

---

# invoices

## Purpose

Represents invoice metadata.

The generated PDF is stored separately.

---

## Document Schema

| Field         | Required | Description                   |
| ------------- | -------- | ----------------------------- |
| id            | Yes      | Invoice ID                    |
| invoiceNumber | Yes      | Human-readable invoice number |
| clientId      | Yes      | Client                        |
| projectId     | No       | Project                       |
| currency      | Yes      | Invoice currency              |
| subtotal      | Yes      | Snapshot subtotal             |
| taxAmount     | Yes      | Snapshot tax                  |
| totalAmount   | Yes      | Snapshot total                |
| issueDate     | Yes      | Invoice issue date            |
| dueDate       | No       | Payment due date              |
| status        | Yes      | Invoice lifecycle             |
| pdfPath       | No       | Storage location              |
| createdAt     | Yes      | Created timestamp             |
| updatedAt     | Yes      | Updated timestamp             |
| createdBy     | Yes      | Creator                       |
| updatedBy     | No       | Last modifier                 |

---

## Status

Draft

Generated

Sent

Paid

Cancelled

Archived

---

⚠ Business Assumption

One invoice belongs to one Client.

Whether one invoice spans multiple Projects requires business validation.

---

# invoiceItems

## Purpose

Represents line items belonging to an Invoice.

---

## Document Schema

| Field       | Required | Description       |
| ----------- | -------- | ----------------- |
| id          | Yes      | Line Item ID      |
| invoiceId   | Yes      | Parent invoice    |
| description | Yes      | Work description  |
| quantity    | Yes      | Quantity          |
| unitRate    | Yes      | Rate              |
| taxRate     | No       | Tax percentage    |
| subtotal    | Yes      | Snapshot subtotal |

---

# expenseCategories

## Purpose

Stores configurable expense categories.

---

## Document Schema

| Field             | Required | Description               |
| ----------------- | -------- | ------------------------- |
| id                | Yes      | Category ID               |
| name              | Yes      | Category name             |
| description       | No       | Description               |
| requiresRecipient | Yes      | Salary requires recipient |
| isActive          | Yes      | Availability              |
| createdAt         | Yes      | Created timestamp         |
| updatedAt         | Yes      | Updated timestamp         |
| createdBy         | Yes      | Creator                   |
| updatedBy         | No       | Last modifier             |

---

# revenueSources

## Purpose

Stores configurable revenue sources used while recording income.

Examples include:

- Fiverr
- Upwork
- Wise
- PayPal
- Direct Client

The collection allows administrators to introduce new revenue sources without requiring application changes.

---

## Document Schema

| Field       | Required | Description                     |
| ----------- | -------- | ------------------------------- |
| id          | Yes      | Revenue Source ID               |
| name        | Yes      | Display name                    |
| description | No       | Optional description            |
| isActive    | Yes      | Whether the source is available |
| createdAt   | Yes      | Created timestamp               |
| updatedAt   | Yes      | Updated timestamp               |
| createdBy   | Yes      | Creator                         |
| updatedBy   | No       | Last modifier                   |

---

## Engineering Notes

Revenue Sources should never be hardcoded in the frontend.

The Income module should always load available sources from this collection.

---

# settings

## Purpose

Stores global application configuration.

Rather than maintaining one large settings document, the collection is composed of multiple configuration documents, each responsible for a single concern.

This keeps unrelated configuration isolated, reduces document growth, and minimizes unnecessary reads and writes.

---

## Configuration Documents

| Document     | Purpose                                           |
| ------------ | ------------------------------------------------- |
| general      | General application settings                      |
| company      | Company information used for invoices and reports |
| currency     | Base currency and exchange rate metadata          |
| taxation     | Default tax configuration                         |
| invoice      | Invoice numbering and invoice defaults            |
| integrations | Third-party integrations and API configuration    |

---

## Engineering Notes

Settings affect only future records.

Changes to settings must never modify historical financial records.

Historical financial documents always retain the values captured when they were created.

---

# system

## Purpose

Stores internal application metadata that is not part of the business domain.

This collection exists for infrastructure concerns rather than business entities.

Typical examples include:

- Invoice number counters
- Future client numbering
- Future project numbering
- Background job metadata
- Cached exchange-rate metadata

---

## Configuration Documents

| Document      | Purpose                           |
| ------------- | --------------------------------- |
| counters      | Sequential numbering              |
| exchangeRates | Cached exchange-rate metadata     |
| jobs          | Background task metadata (future) |

---

## Engineering Notes

The application should never scan collections to generate sequential identifiers.

Cloud Functions should maintain atomic counters inside this collection.

Business modules should never read or modify this collection directly.

---

# auditLogs

## Purpose

Stores immutable audit events.

Audit Logs are append-only.

---

## Document Schema

| Field       | Required | Description                   |
| ----------- | -------- | ----------------------------- |
| id          | Yes      | Audit ID                      |
| entityType  | Yes      | Client, Income, Invoice...    |
| entityId    | Yes      | Target document               |
| action      | Yes      | Created, Updated, Archived... |
| performedBy | Yes      | User                          |
| performedAt | Yes      | Timestamp                     |
| before      | No       | Previous snapshot             |
| after       | No       | Updated snapshot              |
| metadata    | No       | Additional context            |

---

## Engineering Note

Audit Logs are never edited.

Every event represents a historical fact.
