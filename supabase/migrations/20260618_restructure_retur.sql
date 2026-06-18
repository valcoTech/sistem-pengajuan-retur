-- ============================================================
-- Migration: Restructure retur system
-- 1. Add 'principal' column to master_product
-- 2. Drop master_principal table
-- 3. Create master_outlet table (for autocomplete)
-- 4. Add 'outlet_name' column to return_requests
-- ============================================================

-- 1. Add principal column to master_product
ALTER TABLE master_product
  ADD COLUMN IF NOT EXISTS principal TEXT NOT NULL DEFAULT '';

-- 2. Drop master_principal table
DROP TABLE IF EXISTS master_principal;

-- 3. Create master_outlet table
CREATE TABLE IF NOT EXISTS master_outlet (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  outlet_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on master_outlet
ALTER TABLE master_outlet ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read master_outlet
CREATE POLICY "Authenticated users can read master_outlet"
  ON master_outlet FOR SELECT
  TO authenticated
  USING (true);

-- 4. Add outlet_name column to return_requests
ALTER TABLE return_requests
  ADD COLUMN IF NOT EXISTS outlet_name TEXT NOT NULL DEFAULT '';

-- 5. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_master_product_principal ON master_product(principal);
CREATE INDEX IF NOT EXISTS idx_return_requests_outlet_name ON return_requests(outlet_name);
CREATE INDEX IF NOT EXISTS idx_master_outlet_name ON master_outlet(outlet_name);
