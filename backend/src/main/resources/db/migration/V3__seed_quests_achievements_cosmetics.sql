INSERT INTO quest_definitions (id, stable_code, owner_user_id, title, description, quest_type, difficulty, criteria_type, reward_xp, reward_coins, active) VALUES
('33333333-3333-3333-3333-333333333301', 'DAILY_MINDFUL_CHECKIN', NULL, 'Daily Garden Check-In', 'Review your Money and Growth Garden for today.', 'DAILY', 'EASY', 'MANUAL_CHECK', 25, 15, TRUE),
('33333333-3333-3333-3333-333333333302', 'DAILY_HABIT_STEP', NULL, 'Complete a Habit Today', 'Complete at least one scheduled habit today.', 'DAILY', 'MEDIUM', 'COMPLETE_HABIT', 40, 25, TRUE),
('33333333-3333-3333-3333-333333333303', 'WEEKLY_EXPENSE_TRACKER', NULL, 'Weekly Budget Awareness', 'Log at least 3 transactions this week.', 'WEEKLY', 'HARD', 'LOG_3_TRANSACTIONS', 100, 60, TRUE);

INSERT INTO achievement_definitions (id, stable_code, title, description, icon_key, criteria_type, criteria_value, active) VALUES
('44444444-4444-4444-4444-444444444401', 'FIRST_QUEST', 'First Adventure', 'Complete your very first quest in Lumi.', 'star', 'QUESTS_COMPLETED', 1, TRUE),
('44444444-4444-4444-4444-444444444402', 'HABIT_STREAK_3', 'Steady Sprout', 'Reach a 3-day streak on any habit.', 'flame', 'MAX_HABIT_STREAK', 3, TRUE),
('44444444-4444-4444-4444-444444444403', 'XP_LEVEL_2', 'Rising Star', 'Earn 100 XP to reach Level 2.', 'trophy', 'TOTAL_XP', 100, TRUE);

INSERT INTO cosmetic_definitions (id, stable_code, slot, name, species_compatibility, asset_key, coin_cost, active) VALUES
('55555555-5555-5555-5555-555555555501', 'HAT_STAR_CROWN', 'HAT', 'Starlight Crown', 'ALL', 'hat-star-crown', 30, TRUE),
('55555555-5555-5555-5555-555555555502', 'ACC_LAVENDER_SCARF', 'ACCESSORY', 'Lavender Scarf', 'ALL', 'acc-lavender-scarf', 20, TRUE),
('55555555-5555-5555-5555-555555555503', 'BG_MEADOW_GLOW', 'BACKGROUND', 'Pastel Meadow', 'ALL', 'bg-meadow-glow', 40, TRUE);