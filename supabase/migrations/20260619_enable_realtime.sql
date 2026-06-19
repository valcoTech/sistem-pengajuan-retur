-- ============================================================
-- Migration: Enable Realtime for return_requests and return_request_items
-- ============================================================

DO $$
BEGIN
  -- 1. Create supabase_realtime publication if not exists
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;

  -- 2. Add return_requests to publication if not already added
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_rel pr
    JOIN pg_class c ON pr.prrelid = c.oid
    JOIN pg_publication p ON pr.prpubid = p.oid
    WHERE p.pubname = 'supabase_realtime' AND c.relname = 'return_requests'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE return_requests;
  END IF;

  -- 3. Add return_request_items to publication if not already added
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_rel pr
    JOIN pg_class c ON pr.prrelid = c.oid
    JOIN pg_publication p ON pr.prpubid = p.oid
    WHERE p.pubname = 'supabase_realtime' AND c.relname = 'return_request_items'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE return_request_items;
  END IF;
END $$;
