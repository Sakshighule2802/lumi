# LUMI — Application Support & Operations Runbook

This operational guide documents health diagnostics, HTTP error-code triage, database reconciliation queries, and incident recovery procedures for LUMI.

---

## 1. Service Health & Diagnostics

| Component | Endpoint / Command | Expected Output |
| :--- | :--- | :--- |
| **Backend Liveness** | `GET http://localhost:8080/api/v1/health` | `200 OK` — `{"status":"UP"}` |
| **API Documentation** | `http://localhost:8080/swagger-ui.html` | Interactive OpenAPI 3 specification |
| **Flyway Schema Audit** | `SELECT version, description, success FROM flyway_schema_history;` | `V1`, `V2`, `V3` all `success = true` |
| **Frontend Bundle** | `cd frontend && npx ng build` | `Application bundle generation complete` |

---

## 2. HTTP Error Triage Matrix

| HTTP Status | Common Cause | Resolution / Support Action |
| :--- | :--- | :--- |
| **`400 Bad Request`** | Validation error, category/type mismatch, or savings contribution exceeding `target_amount`. | Inspect JSON `fieldErrors` or `message`; verify request payload matches category `transactionType` and remaining goal balance. |
| **`401 Unauthorized`** | Expired 15-minute access JWT or missing/revoked `lumi_refresh_token` cookie. | Trigger `POST /api/v1/auth/refresh` with `withCredentials: true` or re-authenticate via `/login`. |
| **`403 Forbidden`** | User authenticated but `onboardingCompleted = false` on protected feature route. | Complete `POST /api/v1/users/me/onboarding`. |
| **`404 Not Found`** | Resource ID does not exist or belongs to a different user (tenant isolation). | Verify resource UUID under the authenticated user's account. |
| **`409 Conflict`** | Duplicate email registration, overlapping category budget dates, or duplicate same-day habit completion. | Check existing active budget date ranges or `habit_completions` for `(habit_id, local_completion_date)`. |

---

## 3. Financial & Reward Ledger Reconciliation Queries

### Verify User Cash Flow Totals (Excluding Soft-Deleted Entries)
```sql
SELECT type, SUM(amount) AS total_inr
FROM transactions
WHERE user_id = '<USER_UUID>' AND deleted_at IS NULL
GROUP BY type;
```

### Reconcile Savings Goal Balance Against Immutable Contributions
```sql
SELECT g.id, g.title, g.saved_amount, COALESCE(SUM(c.amount), 0) AS ledger_sum
FROM savings_goals g
LEFT JOIN savings_contributions c ON c.goal_id = g.id
GROUP BY g.id, g.title, g.saved_amount
HAVING g.saved_amount <> COALESCE(SUM(c.amount), 0);
```

### Reconcile User XP & Coin Balance Against Reward Ledger
```sql
SELECT u.email, u.total_xp, COALESCE(SUM(r.xp_delta), 0) AS ledger_xp,
       u.coin_balance, COALESCE(SUM(r.coin_delta), 0) AS ledger_coins
FROM users u
LEFT JOIN reward_ledger r ON r.user_id = u.id
GROUP BY u.id, u.email, u.total_xp, u.coin_balance;
```