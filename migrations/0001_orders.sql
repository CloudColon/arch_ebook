-- One row per order. The order itself is a JSON document (see Order in src/server/orders.ts),
-- so new fields need no migration; id and email are columns for lookups.
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX orders_email ON orders (email);
