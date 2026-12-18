# LUMI — Complete Technical & Product Documentation

**Tagline:** *Your money. Your growth. Your little universe.*  
**Version:** 1.0.0  
**Architecture:** Angular 22 (Standalone, Zoneless, Signals) • Java 17 + Spring Boot 3.4.3 • PostgreSQL + Flyway

---

## 1. Executive Summary & Product Vision

LUMI is a full-stack personal finance and habit-building web application designed around a calm, pastel fantasy universe. Rather than treating budgeting and daily routines as sterile spreadsheets, LUMI pairs strict double-precision accounting and atomic reward ledgers with a reactive fantasy companion (**Panda**, **Puppy**, **Kitty**, or **Teddy**) that grows alongside the user.

### Core Pillars
1. **Money Garden (`/transactions`, `/budgets-savings`):** Manual Indian Rupee (`INR ₹`) income and expense tracking, monthly cash-flow reconciliation, category spending donut charts, category spending budgets with overspend visibility, and ledger-backed savings goals with 4-stage botanical growth plants.
2. **Growth Garden (`/growth`):** Daily and custom weekday (`Mon`–`Sun`) habits with timezone-aware streak calculation, duplicate same-day completion locks, habit archiving, and daily/weekly/personal quests.
3. **Adventure World & Companion Sanctuary (`/adventure`, `/companion`, `/dashboard`):** Deterministic XP and leveling (`level = floor(xp / 100) + 1`), dynamic achievement unlocks, coin-validated cosmetic unlocks (`HAT`, `ACCESSORY`, `OUTFIT`, `BACKGROUND`), and a hybrid layered companion stage supporting 6 reaction states (`IDLE`, `PETTING`, `HAPPY`, `CELEBRATE`, `SLEEPY`, `SURPRISED`).

### Version 1 Scope & Intentional Constraints
- **Currency:** Locked strictly to **Indian Rupee (`INR ₹`)** across all accounts and timezones (multi-currency conversion is intentionally excluded in v1).
- **Timezone:** User-configurable IANA timezone (default `Asia/Kolkata`) governing local calendar dates for habit streaks and monthly financial report cutoffs.
- **Data Privacy:** Manual financial entry only; no bank account scraping, UPI integration, real-money purchases, or external AI API calls.

---

## 2. System Architecture

```mermaid
flowchart LR
  Browser["Angular 22 SPA\n(Zoneless + Signals)\nhttp://localhost:4200"]
  Proxy["Dev Proxy (/api/*)"]
  API["Spring Boot 3.4.3 REST API\nSpring Security + JWT\nhttp://localhost:8080"]
  DB[("PostgreSQL (lumi_db)\nFlyway V1-V3 Migrations\n18 Normalized Tables")]

  Browser --> Proxy --> API --> DB
```

### Technology Stack & Versions
- **Frontend:** Angular `22.3.0`, TypeScript `6.0.2`, SCSS, RxJS `7.8`, Vitest `5.0`
- **Backend:** Java `17`, Spring Boot `3.4.3`, Spring Security, Spring Data JPA / Hibernate, Bean Validation, Springdoc OpenAPI `2.8.5`
- **Database:** PostgreSQL with Flyway (`V1__init_schema.sql`, `V2__seed_categories.sql`, `V3__seed_quests_achievements_cosmetics.sql`)

---

## 3. Security & Data Ownership Model

1. **Authentication & Token Strategy:**
   - Passwords are hashed using **BCrypt** (`strength = 10`) and never returned in DTOs or logs.
   - Email addresses are normalized (`trim().toLowerCase(Locale.ROOT)`) with a unique database constraint.
   - `POST /api/v1/auth/login` issues a **15-minute in-memory JWT access token** and sets an **`HttpOnly`, `SameSite=Strict` refresh cookie** (`lumi_refresh_token`) backed by SHA-256 token hashes in `refresh_tokens` with automatic rotation and revocation on logout.
2. **Strict Tenant Isolation:**
   - Every user-owned endpoint derives `userId` exclusively from `CurrentUserProvider` (validated JWT `sub` claim).
   - Client-supplied owner IDs are never accepted; cross-user resource lookups return `404 Not Found` without leaking existence.

---

## 4. Database Schema & Financial/Concurrency Invariants

- **Money Precision:** Stored as `NUMERIC(14, 2)` in PostgreSQL and mapped to `java.math.BigDecimal` in Java (`RoundingMode.HALF_UP`). Floating-point types (`float`/`double`) are prohibited.
- **Soft Deletion:** Transactions use `deleted_at TIMESTAMPTZ` so historical audit trails remain intact while soft-deleted entries are excluded from all cash-flow and budget totals.
- **Concurrency & Idempotency:**
  - **Budgets:** Pessimistic locking prevents overlapping active budgets for the same user and category. Remaining balance (`limit - spent`) is un-clamped so overspending displays clearly as a negative INR value.
  - **Savings Goals:** Pessimistic locking (`findByIdAndUserIdForUpdate`) ensures concurrent contributions cannot exceed `target_amount`; each contribution writes an immutable row to `savings_contributions` and auto-completes the goal when `saved_amount == target_amount`.
  - **Habits & Quests:** `UNIQUE (habit_id, local_completion_date)` prevents duplicate daily completions; `reward_ledger` enforces `idempotency_key UNIQUE` so retries or simultaneous quest completions grant XP and coins atomically **exactly once**.
  - **Cosmetic Unlocks:** Pessimistic user-row lock verifies `coinBalance >= coinCost` before writing a negative `coin_delta` entry to `reward_ledger`.

---

## 5. REST API Reference (`/api/v1`)

| Domain | Method & Endpoint | Description |
| :--- | :--- | :--- |
| **Health** | `GET /api/v1/health` | Public liveness check (`{ "status": "UP" }`) |
| **Auth** | `POST /api/v1/auth/register` | Register new user (`201 Created` / `409 Conflict`) |
| **Auth** | `POST /api/v1/auth/login` | Authenticate & set refresh cookie (`200 OK`) |
| **Auth** | `POST /api/v1/auth/refresh` | Rotate refresh cookie & issue new access JWT |
| **Auth** | `POST /api/v1/auth/logout` | Revoke refresh token & clear cookie (`204 No Content`) |
| **Profile** | `GET / PATCH /api/v1/users/me` | Read or update display name & IANA timezone |
| **Onboarding** | `POST /api/v1/users/me/onboarding` | Complete onboarding & create initial companion |
| **Companion** | `GET / PATCH /api/v1/companion` | Read or update species (`PUPPY`, `KITTY`, `TEDDY`, `PANDA`) & name |
| **Transactions** | `GET / POST /api/v1/transactions` | Paginated filtered list (`month`, `type`, `categoryId`) & create INR entry |
| **Transactions** | `PUT / DELETE /api/v1/transactions/{id}` | Update or soft-delete transaction |
| **Summary** | `GET /api/v1/transactions/summary` | Monthly INR income, expenses & net cash flow |
| **Budgets** | `GET / POST / PUT / DELETE /api/v1/budgets` | Manage category spending limits & live spent/remaining totals |
| **Savings** | `GET / POST /api/v1/savings-goals` | Create & list savings goals |
| **Savings** | `POST /api/v1/savings-goals/{id}/contributions` | Append immutable INR contribution (`400` if exceeds target) |
| **Savings** | `PATCH /api/v1/savings-goals/{id}/status` | Pause, resume, or cancel a goal |
| **Habits** | `GET / POST /api/v1/habits` | List habits with derived streaks & create Daily/Weekday habit |
| **Habits** | `POST /api/v1/habits/{id}/completions` | Record local-date completion (`409` on duplicate date) |
| **Habits** | `PATCH /api/v1/habits/{id}/archive` | Archive habit while preserving completion history |
| **Quests** | `GET / POST /api/v1/quests` | List active Daily/Weekly/Personal quests & create personal quest |
| **Quests** | `POST /api/v1/quests/{id}/complete` | Verify criteria & atomically grant XP + coins |
| **Adventure** | `GET /api/v1/achievements` | Evaluate & list unlocked/locked achievements |
| **Adventure** | `GET /api/v1/cosmetics` & `POST .../unlock` | List catalog & unlock item using virtual coins |
| **Adventure** | `PUT /api/v1/companion/equipped/{slot}` | Equip owned cosmetic (`HAT`, `OUTFIT`, `ACCESSORY`, `BACKGROUND`) |
| **Dashboard** | `GET /api/v1/dashboard` | Unified authenticated snapshot reconciling all modules |

---

## 6. Verification Evidence

- **Backend Integration Test Suite (`mvn clean verify`):** **13 / 13 passing** (`HealthControllerTest`, `AuthIntegrationTest`, `OnboardingAndCompanionIntegrationTest`, `TransactionIntegrationTest`, `BudgetAndSavingsIntegrationTest`, `HabitAndQuestIntegrationTest`, `AdventureIntegrationTest`).
- **Frontend Production Build (`npx ng build`):** Clean Angular 22 production bundle with `0` TypeScript errors and dev-only routes excluded from production.