-- Part B: what Gemini read from call summaries, comments and deal descriptions.
-- Run after seed.sql. Safe to run again.
CREATE TABLE IF NOT EXISTS client_signals (
  client_id TEXT PRIMARY KEY REFERENCES clients(id),
  signals JSONB NOT NULL,
  alerts JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS deal_features (
  deal_id TEXT PRIMARY KEY REFERENCES deals(id),
  features JSONB NOT NULL
);
