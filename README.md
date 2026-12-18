# LUMI — Personal Finance, Habit & Gamified Growth Platform

[![LUMI CI](https://github.comSakshighule2802/lumi/actions/workflows/ci.yml/badge.svg)](https://github.comSakshighule2802/lumi/actions/workflows/ci.yml)

**Your money. Your growth. Your little universe.**

LUMI is a full-stack personal finance and habit-building web application set inside a calm, pastel fantasy world. Users track Indian Rupee (`INR ₹`) income, expenses, budgets, and savings goals alongside daily/weekday habit streaks, quests, achievements, and an interactive fantasy companion (**Panda**, **Puppy**, **Kitty**, or **Teddy**) with wearable cosmetics.

---

## Key Features

### 1. Money Garden (Personal Finance in `INR ₹`)
- **Cash Flow & Ledger (`/transactions`):** Create, filter, edit, and soft-delete manual income and expense entries with `BigDecimal` / `NUMERIC(14,2)` precision, timezone-safe local date handling, pagination, and a live SVG category spending breakdown donut chart.
- **Budgets & Savings Jars (`/budgets-savings`):** Category spending limits with overlap prevention, live fill bars, un-clamped overspend alerts, and immutable ledger-backed savings goals with 4-stage botanical growth plants, Pause/Resume controls, and overfunding protection.

### 2. Growth Garden (Habits & Quests)
- **Habits & Streaks (`/growth`):** Daily and custom weekday (`Mon`–`Sun`) habits with timezone-aware streak calculation, duplicate same-day completion prevention, and habit archiving.
- **Quest Board (`/growth`):** Daily, weekly, and personal quests with backend-owned XP and coin rewards granted atomically through an append-only idempotent reward ledger.

### 3. Adventure World & Companion Sanctuary
- **Interactive Companion (`/adventure`, `/companion`, `/dashboard`):** Choose **Panda**, **Puppy**, **Kitty**, or **Teddy** during onboarding and switch anytime without losing XP, coins, or history. Supports 6 reaction states (`IDLE`, `PETTING`, `HAPPY`, `CELEBRATE`, `SLEEPY`, `SURPRISED`), tap-to-pet hearts, speech bubbles, and wearable `HAT`, `ACCESSORY`, `OUTFIT`, and `BACKGROUND` slots.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Angular 22 (Standalone Components, Zoneless Change Detection, Signals), TypeScript, SCSS |
| **Backend** | Java 17, Spring Boot 3.4.3, Spring Security (Stateless JWT + `HttpOnly` Refresh Cookie), Spring Data JPA |
| **Database** | PostgreSQL with Flyway Versioned Migrations (`V1`–`V3`) |
| **API Docs & Tests** | Springdoc OpenAPI / Swagger UI, JUnit 5, Spring Boot Test (`MockMvc`), Angular CLI |

---

## Application Screenshots

| Welcome & Companion Preview | Onboarding Wizard |
| :---: | :---: |
| ![Welcome Screen](docs/screenshots/welcome.png) | ![Onboarding Screen](docs/screenshots/onboarding.png) |

| Unified Dashboard | Money Garden — Cash Flow & Breakdown |
| :---: | :---: |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Money Garden Overview](docs/screenshots/money-garden1.png) |

| Money Garden — Entry & Filtered Ledger | Budgets & Botanical Savings Jars |
| :---: | :---: |
| ![Money Garden Ledger](docs/screenshots/money-garden2.png) | ![Budgets & Savings](docs/screenshots/budget-savings.png) |

| Growth Garden (Habits & Quests) | Adventure World Dressing Room |
| :---: | :---: |
| ![Growth Garden](docs/screenshots/growth-garden.png) | ![Adventure World](docs/screenshots/adventure-world.png) |

| Companion & Profile Settings |
| :---: |
| ![Companion & Profile](docs/screenshots/companion-profile.png) |

---

## Local Setup & Running

### Prerequisites
- **Java JDK 17+** & **Apache Maven 3.9+**
- **Node.js 20+ LTS** & **npm**
- **PostgreSQL** running locally with database `lumi_db` (`user: lumi_user`, `password: lumi_dev_pass`)

### 1. Start the Spring Boot Backend (`http://localhost:8080`)
```powershell
cd backend
mvn spring-boot:run
```
- Interactive Swagger UI: `http://localhost:8080/swagger-ui.html`

### 2. Start the Angular Frontend (`http://localhost:4200`)
```powershell
cd frontend
npm install
npm start
```
- Open `http://localhost:4200` in your browser.

---

## Verification & Documentation
- **Full Technical & Architecture Specification:** See [`docs/LUMI-PROJECT-DOCUMENTATION.md`](docs/LUMI-PROJECT-DOCUMENTATION.md)
- **Manual End-to-End QA Checklist:** See [`docs/testing/manual-qa-checklist.md`](docs/testing/manual-qa-checklist.md)
- **Run Backend Integration Tests:** `cd backend && mvn clean verify`
- **Run Frontend Production Build:** `cd frontend && npx ng build`
### Quick Start with Docker Compose (PostgreSQL + Backend)
```powershell
docker compose up -d --build
```

### Manual PostgreSQL Setup (If Not Using Docker)
```sql
CREATE DATABASE lumi_db;
CREATE USER lumi_user WITH PASSWORD 'lumi_dev_pass';
GRANT ALL PRIVILEGES ON DATABASE lumi_db TO lumi_user;
```
- **Application Support & Operations Runbook:** See [docs/support-runbook.md](docs/support-runbook.md)