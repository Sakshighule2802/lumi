-- V1__init_schema.sql: LUMI Master Schema

CREATE TABLE users (
    id UUID PRIMARY KEY,
    display_name VARCHAR(60) NOT NULL CHECK (char_length(btrim(display_name)) > 0),
    email_normalized VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('USER', 'ADMIN')),
    timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
    onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(128) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);

CREATE TABLE companions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    species VARCHAR(20) NOT NULL CHECK (species IN ('PUPPY', 'KITTY', 'TEDDY', 'PANDA')),
    display_name VARCHAR(40) NOT NULL CHECK (char_length(btrim(display_name)) > 0),
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE categories (
    id UUID PRIMARY KEY,
    owner_user_id UUID NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL CHECK (char_length(btrim(name)) > 0),
    transaction_type VARCHAR(15) NOT NULL CHECK (transaction_type IN ('INCOME', 'EXPENSE')),
    icon_key VARCHAR(40) NOT NULL DEFAULT 'tag',
    active BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE UNIQUE INDEX uq_categories_user_type_name
    ON categories (COALESCE(owner_user_id, '00000000-0000-0000-0000-000000000000'::uuid), transaction_type, lower(name));

CREATE TABLE transactions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    type VARCHAR(15) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    description VARCHAR(255) NULL,
    transaction_date DATE NOT NULL,
    deleted_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_transactions_user_date ON transactions(user_id, transaction_date);

CREATE TABLE budgets (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    limit_amount NUMERIC(14,2) NOT NULL CHECK (limit_amount > 0),
    status VARCHAR(20) NOT NULL CHECK (status IN ('ACTIVE', 'ARCHIVED')),
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_budgets_period CHECK (period_start <= period_end)
);
CREATE INDEX idx_budgets_user_period ON budgets(user_id, period_start, period_end);

CREATE TABLE savings_goals (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(80) NOT NULL CHECK (char_length(btrim(title)) > 0),
    target_amount NUMERIC(14,2) NOT NULL CHECK (target_amount > 0),
    target_date DATE NULL,
    icon_theme VARCHAR(40) NOT NULL DEFAULT 'sprout',
    status VARCHAR(20) NOT NULL CHECK (status IN ('ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED')),
    created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_savings_goals_user_status ON savings_goals(user_id, status);

CREATE TABLE savings_contributions (
    id UUID PRIMARY KEY,
    goal_id UUID NOT NULL REFERENCES savings_goals(id) ON DELETE RESTRICT,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    contribution_date DATE NOT NULL,
    note VARCHAR(200) NULL,
    created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_savings_contributions_goal_id ON savings_contributions(goal_id);

CREATE TABLE habits (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(80) NOT NULL CHECK (char_length(btrim(title)) > 0),
    description VARCHAR(255) NULL,
    schedule_type VARCHAR(20) NOT NULL CHECK (schedule_type IN ('DAILY', 'WEEKDAYS')),
    weekdays_mask VARCHAR(27) NULL,
    start_date DATE NOT NULL,
    reminder_time TIME NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_habits_user_active ON habits(user_id, active);

CREATE TABLE habit_completions (
    id UUID PRIMARY KEY,
    habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE RESTRICT,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    local_completion_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_habit_completion_date UNIQUE (habit_id, local_completion_date)
);
CREATE INDEX idx_habit_completions_user_date ON habit_completions(user_id, local_completion_date);

CREATE TABLE quest_definitions (
    id UUID PRIMARY KEY,
    stable_code VARCHAR(50) NOT NULL UNIQUE,
    owner_user_id UUID NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(100) NOT NULL CHECK (char_length(btrim(title)) > 0),
    description VARCHAR(255) NOT NULL,
    quest_type VARCHAR(15) NOT NULL CHECK (quest_type IN ('DAILY', 'WEEKLY', 'PERSONAL')),
    difficulty VARCHAR(15) NOT NULL CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
    criteria_type VARCHAR(40) NOT NULL,
    reward_xp INTEGER NOT NULL CHECK (reward_xp >= 0 AND reward_xp <= 500),
    reward_coins INTEGER NOT NULL CHECK (reward_coins >= 0 AND reward_coins <= 500),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE user_quests (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quest_definition_id UUID NOT NULL REFERENCES quest_definitions(id) ON DELETE RESTRICT,
    period_key VARCHAR(20) NOT NULL,
    status VARCHAR(15) NOT NULL CHECK (status IN ('ACTIVE', 'COMPLETED')),
    completed_at TIMESTAMPTZ NULL,
    CONSTRAINT uq_user_quest_instance UNIQUE (user_id, quest_definition_id, period_key)
);

CREATE TABLE reward_ledger (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    source_type VARCHAR(30) NOT NULL,
    source_id UUID NOT NULL,
    xp_delta INTEGER NOT NULL CHECK (xp_delta >= 0),
    coin_delta INTEGER NOT NULL,
    idempotency_key VARCHAR(120) NOT NULL UNIQUE,
    audit_note VARCHAR(200) NULL,
    created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_reward_ledger_user_created ON reward_ledger(user_id, created_at);

CREATE TABLE achievement_definitions (
    id UUID PRIMARY KEY,
    stable_code VARCHAR(50) NOT NULL UNIQUE,
    title VARCHAR(80) NOT NULL,
    description VARCHAR(255) NOT NULL,
    icon_key VARCHAR(40) NOT NULL,
    criteria_type VARCHAR(40) NOT NULL,
    criteria_value INTEGER NOT NULL CHECK (criteria_value > 0),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE user_achievements (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    achievement_definition_id UUID NOT NULL REFERENCES achievement_definitions(id) ON DELETE RESTRICT,
    unlocked_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_user_achievement UNIQUE (user_id, achievement_definition_id)
);

CREATE TABLE cosmetic_definitions (
    id UUID PRIMARY KEY,
    stable_code VARCHAR(50) NOT NULL UNIQUE,
    slot VARCHAR(20) NOT NULL CHECK (slot IN ('HAT', 'OUTFIT', 'ACCESSORY', 'BACKGROUND')),
    name VARCHAR(60) NOT NULL,
    species_compatibility VARCHAR(60) NOT NULL,
    asset_key VARCHAR(80) NOT NULL,
    coin_cost INTEGER NOT NULL CHECK (coin_cost >= 0),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE user_cosmetics (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    cosmetic_definition_id UUID NOT NULL REFERENCES cosmetic_definitions(id) ON DELETE RESTRICT,
    unlocked_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_user_cosmetic UNIQUE (user_id, cosmetic_definition_id)
);

CREATE TABLE companion_equipped_cosmetics (
    companion_id UUID NOT NULL REFERENCES companions(id) ON DELETE CASCADE,
    slot VARCHAR(20) NOT NULL CHECK (slot IN ('HAT', 'OUTFIT', 'ACCESSORY', 'BACKGROUND')),
    cosmetic_definition_id UUID NOT NULL REFERENCES cosmetic_definitions(id) ON DELETE RESTRICT,
    PRIMARY KEY (companion_id, slot)
);
