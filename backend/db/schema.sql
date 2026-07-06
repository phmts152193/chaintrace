-- ChainTrace PostgreSQL schema
-- Run this once to set up the database
-- psql -d your_db_name -f schema.sql

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Companies
CREATE TABLE IF NOT EXISTS companies (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(255) NOT NULL,
  sector      VARCHAR(100),
  plan        VARCHAR(20) DEFAULT 'starter',
  erp_type    VARCHAR(50),
  eu_buyer    VARCHAR(255),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Reporting periods
CREATE TABLE IF NOT EXISTS reporting_periods (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id  UUID REFERENCES companies(id) ON DELETE CASCADE,
  year_label  VARCHAR(20) NOT NULL,  -- e.g. "FY 2024-25"
  start_date  DATE,
  end_date    DATE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Transactions (the core data table)
CREATE TABLE IF NOT EXISTS transactions (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id            UUID REFERENCES companies(id) ON DELETE CASCADE,
  reporting_period_id   UUID REFERENCES reporting_periods(id),
  row_index             INTEGER,
  supplier_name         VARCHAR(255),
  description           TEXT,
  quantity              NUMERIC(15, 4),
  quantity_unit         VARCHAR(50),
  spend_inr             NUMERIC(15, 2),
  transaction_date      DATE,
  currency              VARCHAR(10) DEFAULT 'INR',

  -- AI classification output
  scope                 INTEGER CHECK (scope IN (1, 2, 3)),
  ghg_category          VARCHAR(10),       -- cat1, cat4, cat5, cat6, cat9, null
  category_name         VARCHAR(255),
  material_type         VARCHAR(100),
  confidence            NUMERIC(4, 3),     -- 0.000 to 1.000

  -- Calculation output
  emission_factor       NUMERIC(15, 6),
  ef_unit               VARCHAR(50),
  ef_source             VARCHAR(100),
  co2e_tonnes           NUMERIC(15, 4),
  calculation_method    VARCHAR(20),       -- activity_based | spend_based | no_data
  data_quality          VARCHAR(10),       -- high | low | none

  created_at            TIMESTAMPTZ DEFAULT NOW()
);

-- Reports
CREATE TABLE IF NOT EXISTS reports (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id    UUID REFERENCES companies(id) ON DELETE CASCADE,
  year_label    VARCHAR(20),
  format        VARCHAR(20),    -- csrd | brsr | gri | combined
  total_scope1  NUMERIC(15, 2),
  total_scope2  NUMERIC(15, 2),
  total_scope3  NUMERIC(15, 2),
  total_all     NUMERIC(15, 2),
  pdf_url       TEXT,
  generated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_transactions_company   ON transactions(company_id);
CREATE INDEX IF NOT EXISTS idx_transactions_scope     ON transactions(scope);
CREATE INDEX IF NOT EXISTS idx_transactions_material  ON transactions(material_type);
CREATE INDEX IF NOT EXISTS idx_reports_company        ON reports(company_id);

-- Row-level security: each query MUST filter by company_id
-- This ensures no cross-tenant data leakage
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
