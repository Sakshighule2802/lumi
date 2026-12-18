# LUMI Manual End-to-End QA Checklist

1. **Auth & Onboarding:** Register -> Sign In -> Complete Onboarding (choose Puppy/Kitty/Teddy/Panda + name + Asia/Kolkata) -> Verify redirect to `/dashboard`.
2. **Money Garden (`/transactions`):** Add INR Income and Expense entries -> Verify monthly KPI cards reconcile -> Edit an entry -> Soft-delete an entry and confirm totals update.
3. **Budgets & Savings (`/budgets-savings`):** Create an Expense category budget -> Exceed limit and verify negative remaining balance -> Create Savings Goal -> Add contributions up to target -> Verify overfunding is rejected.
4. **Growth Garden (`/growth`):** Create Daily/Weekday habit -> Complete today -> Verify streak increments and duplicate same-day completion is blocked -> Complete Daily Check-In or Personal Quest -> Verify XP & Coins increase.
5. **Adventure World (`/adventure` & `/companion`):** Unlock a cosmetic using earned coins -> Equip it -> Switch companion species on `/companion` and confirm XP, coins, and history remain intact.