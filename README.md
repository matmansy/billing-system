# Billing System

A NestJS billing system for managing invoices, payments, and receipts — built as a take-home assessment for LittleLives.

---

## Tech Stack

| Layer           | Technology                          |
| --------------- | ----------------------------------- |
| Framework       | NestJS 11                           |
| Language        | TypeScript                          |
| ORM             | Prisma 7                            |
| Database        | PostgreSQL (via Docker)             |
| Package Manager | pnpm                                |
| Validation      | class-validator + class-transformer |

---

## Project Setup

### Prerequisites

- Node.js v18+
- pnpm
- Docker Desktop

### 1. Install dependencies

```bash
pnpm install
```

### 2. Start the PostgreSQL database

```bash
docker run --name billing-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=billing \
  -p 5433:5432 \
  -d postgres:16
```

> **Note:** Port 5433 is used instead of the default 5432 to avoid conflicts with any locally installed PostgreSQL instance.

### 3. Configure environment

Create a .env file in root:

```env
DATABASE_URL="postgresql://postgres:password@127.0.0.1:5433/billing"
```

### 4. Run database migrations

```bash
pnpm prisma migrate dev
```

### 5. Start the development server

```bash
pnpm start:dev
```

---

## Project Structure

```
src/
├── prisma/               # Shared PrismaService (Global module)
│   ├── prisma.module.ts
│   └── prisma.service.ts
├── modules/
│   ├── invoice/          # Invoice creation and calculation
│   │   ├── dto/
│   │   │   └── create-invoice.dto.ts
│   │   ├── invoice.controller.ts
│   │   ├── invoice.module.ts
│   │   ├── invoice.service.ts
│   │   └── invoice.controller.spec.ts
│   ├── payment/          # Payment processing (scaffold)
│   └── receipt/          # Receipt generation (scaffold)
├── app.module.ts
└── main.ts
generated/
└── prisma/               # Prisma-generated client (auto-generated)
prisma/
├── schema.prisma
└── migrations/
```

---

## Core Functions

### 1. Invoice Calculation — calculateInvoiceTotal(items, taxRate)

Located in `InvoiceService`. Takes an array of line items and a tax rate, and returns computed totals.

```
lineTotal    = quantity × unitPrice          (per item)
taxAmount    = round(lineTotal × taxRate)    (per item, rounded to avoid float errors)
totalAmount  = sum lineTotal                   (sum across all items)
totalTax     = sum taxAmount
outstandingAmount = totalAmount + totalTax
```

**Tax rate** is hardcoded as 0.07 (7% GST) in the service as it is a business rule.

### 2. Payment Processing — processPayment() (scaffold)

Located in `PaymentService`. Not yet implemented.

### 3. Receipt Generation — generateReceipt() (scaffold)

Located in `ReceiptService`. Not yet implemented.

---

## API Endpoints (scaffold)

### Invoice

| Method | Route           | Description          |
| ------ | --------------- | -------------------- |
| `POST` | `/invoices`     | Create a new invoice |
| `GET`  | `/invoices`     | List all invoices    |
| `GET`  | `/invoices/:id` | Get invoice by ID    |

### Payment

| Method | Route           | Description           |
| ------ | --------------- | --------------------- |
| `POST` | `/payments`     | Process a new payment |
| `GET`  | `/payments`     | List all payments     |
| `GET`  | `/payments/:id` | Get payment by ID     |

### Receipt

| Method | Route           | Description          |
| ------ | --------------- | -------------------- |
| `POST` | `/receipts`     | Create a new receipt |
| `GET`  | `/receipts`     | List all receipts    |
| `GET`  | `/receipts/:id` | Get receipt by ID    |

---

## Design Decisions & Trade-offs

### 1. Money stored as integers (cents), not floats

Decision: All monetary fields (unitPrice, lineTotal, totalAmount, etc.) are stored as `Int` in the database, representing the smallest currency unit (cents).

Why: Floating-point arithmetic is unreliable for money. `0.1 + 0.2 !== 0.3`. Using integers eliminates this entirely.

Trade-off: The API consumer must send and interpret values as cents.

---

### 2. Tax rate is a server-side business rule, not a client input

Decision: `TAX_RATE = 0.07` (7% GST) is a constant in `InvoiceService`, not accepted from the request body.

Why: Allowing clients to supply a tax rate opens a security and consistency risk.

Trade-off: Changing the tax rate requires a code change and redeployment.

---

### 3. PostgreSQL over SQLite

Decision: Use PostgreSQL rather than SQLite.

Why: Prisma 7 does not support enum types with the SQLite provider. The schema uses enums extensively (InvoiceStatus, PaymentMethod, PaymentStatus). PostgreSQL supports enums natively and is production-appropriate.

Trade-off: Requires Docker for local development instead of zero-setup file-based SQLite.

---

### 3. Global `PrismaModule`

**Decision:** `PrismaModule` is decorated with `@Global()`.

Why: Every feature module (Invoice, Payment, Receipt) needs `PrismaService`. Making it global avoids importing `PrismaModule` into every feature module — reducing boilerplate.

Trade-off: Global modules can hide dependencies and make unit testing slightly more involved (you need to explicitly mock `PrismaService` in tests).

---

### 4. `taxAmount` computed per-item and stored

Decision: Each InvoiceItem stores its own taxAmount rather than computing it at query time.

Why: Rounding is applied per-item (`Math.round`), which is the standard accounting practice. If tax were computed on the total, rounding errors could accumulate differently. Storing it also makes the receipt/audit trail accurate even if the tax rate changes later.

---

## Known Limitations & Assumptions

### Limitations

- Payment and Receipt modules are scaffolded only: processPayment() and generateReceipt() are not yet implemented. The controllers exist with commented-out route handlers.

- No authentication or authorization: All endpoints are publicly accessible. In production, JWT guards and role-based access control (RBAC) would be required.

- No input sanitization beyond validation: class-validator validates shape and types, but there is no rate limiting, request size limiting, or protection against very large items arrays.

### Assumptions

- All monetary values are provided and stored in the smallest currency unit (cents).
- The tax rate of 7% GST is uniform across all invoice items and is not configurable per item.
