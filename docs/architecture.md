# LUMI — System Architecture

## 1. High-Level Component Architecture

```mermaid
flowchart LR
  SPA["Angular 22 SPA\n(Standalone, Zoneless, Signals)\nhttp://localhost:4200"]
  Proxy["Angular Dev Proxy (/api/*)"]
  API["Java 17 & Spring Boot 3.4.3 REST API\n(Spring Security Stateless JWT + HttpOnly Refresh Cookie)\nhttp://localhost:8080"]
  DB[("PostgreSQL (lumi_db)\nFlyway Migrations V1-V3\n18 Normalized Tables")]

  SPA --> Proxy --> API --> DB
```

## 2. Domain & Atomic Ledger Flow

```mermaid
flowchart TD
  User["Authenticated JWT Principal"] --> Money["Money Garden\n(INR Transactions, Budgets, Savings Goals)"]
  User --> Growth["Growth Garden\n(Daily/Weekday Habits & Quests)"]
  User --> Adventure["Adventure World\n(Companion, XP/Levels, Achievements, Cosmetics)"]

  Money --> LedgerFin["savings_contributions\n(Pessimistic Lock + Immutable Ledger)"]
  Growth --> LedgerRew["reward_ledger\n(Idempotency Key + Append-Only XP/Coins)"]
  Adventure --> LedgerRew
```

## 3. Repository Structure

- `backend/` — Java 17 + Spring Boot 3.4.3 REST API with modular domain packages (`auth`, `user`, `companion`, `category`, `transaction`, `budget`, `savings`, `habit`, `quest`, `reward`, `achievement`, `cosmetic`, `report`), Flyway SQL migrations, OpenAPI/Swagger UI, and 13 integration tests.
- `frontend/` — Angular 22 standalone zoneless TypeScript + SCSS application with hybrid layered companion engine (`Panda`, `Puppy`, `Kitty`, `Teddy`) and responsive shell.
- `docs/` — Technical documentation (`LUMI-PROJECT-DOCUMENTATION.md`), architecture diagram (`architecture.md`), Postman collection (`lumi.postman_collection.json`), QA checklist (`testing/manual-qa-checklist.md`), and screenshots (`screenshots/`).