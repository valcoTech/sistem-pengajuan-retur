-- ============================================================
-- Migration: Fix RMA sequence and auto-generation logic
-- ============================================================

-- 1. Create sequence for RMA number generation if not exists
CREATE SEQUENCE IF NOT EXISTS return_requests_rma_seq;

-- 2. Drop ALL triggers on return_requests table (except updated_at trigger) to prevent overwriting of rma_number
DO $$
DECLARE
  trig RECORD;
BEGIN
  FOR trig IN 
    SELECT tgname 
    FROM pg_trigger 
    WHERE tgrelid = 'return_requests'::regclass 
      AND NOT tgisinternal
  LOOP
    -- Keep standard updated_at triggers
    IF trig.tgname NOT ILIKE '%updated_at%' THEN
      EXECUTE 'DROP TRIGGER IF EXISTS ' || trig.tgname || ' ON return_requests;';
      RAISE NOTICE 'Dropped trigger: %', trig.tgname;
    END IF;
  END LOOP;
END $$;

-- 3. Sync the sequence with the existing RMA numbers (handling any non-numeric safely)
SELECT setval(
  'return_requests_rma_seq', 
  COALESCE(
    (
      SELECT MAX(NULLIF(regexp_replace(rma_number, '\D', '', 'g'), '')::bigint) 
      FROM return_requests 
      WHERE rma_number ~ '\d'
    ),
    0
  ) + 1, 
  false
);

-- 4. Set the default value of rma_number column to use the sequence
ALTER TABLE return_requests 
  ALTER COLUMN rma_number SET DEFAULT ('RMA-' || LPAD(nextval('return_requests_rma_seq')::TEXT, 5, '0'));
