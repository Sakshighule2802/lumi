# LUMI — Personal Finance, Habit & Gamified Growth Platform

**Your money. Your growth. Your little universe.**

## Architecture Overview
- **Frontend:** Angular 22 standalone application (`frontend/`) with pastel lavender/sky/mint/butter glassmorphic design system, in-memory JWT access tokens, and `HttpOnly` refresh cookie handling.
- **Backend:** Java 17 + Spring Boot 3.4 REST API (`backend/`) with modular domain packages (`auth`, `user`, `companion`, `category`, `transaction`, `budget`, `savings`, `habit`, `quest`, `reward`, `achievement`, `cosmetic`, `report`).
- **Database:** PostgreSQL (`lumi_db`) with Flyway versioned migrations (`V1__init_schema.sql`, `V2__seed_categories.sql`, `V3__seed_quests_achievements_cosmetics.sql`).

## Local Setup & Running
1. **Start PostgreSQL** (`lumi_db`, user `lumi_user`, password `lumi_dev_pass`).
2. **Run Backend API (`http://localhost:8080`):**
   ```powershell
   cd backend
   mvn spring-boot:run
   ```
   Swagger UI: `http://localhost:8080/swagger-ui.html`
3. **Run Frontend App (`http://localhost:4200`):**
   ```powershell
   cd frontend
   npm start
   ```

## Verification
- Backend integration suite: `cd backend && mvn clean verify` (13 automated tests covering Auth, Onboarding, Companion, INR Transactions, Budgets, Savings Goals, Habits/Streaks, Quests, Rewards, Cosmetics, and Dashboard Reconciliation).
- Frontend production build: `cd frontend && npx ng build`.