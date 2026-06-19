-- ============================================================
-- Migration: Add distinct principals RPC and table indexes
-- ============================================================

-- 1. Create RPC function to fetch distinct principals from master_product
CREATE OR REPLACE FUNCTION get_distinct_principals(search_query text DEFAULT NULL)
RETURNS TABLE (principal_name text)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF search_query IS NULL OR search_query = '' THEN
    RETURN QUERY
    SELECT DISTINCT principal::text
    FROM master_product
    WHERE principal IS NOT NULL AND principal <> ''
    ORDER BY principal;
  ELSE
    RETURN QUERY
    SELECT DISTINCT principal::text
    FROM master_product
    WHERE principal IS NOT NULL AND principal <> ''
      AND principal ILIKE '%' || search_query || '%'
    ORDER BY principal;
  END IF;
END;
$$;

-- Grant execution to authenticated and anonymous users
GRANT EXECUTE ON FUNCTION get_distinct_principals(text) TO anon, authenticated;

-- 2. Create missing indexes to speed up dashboard loading and queries
CREATE INDEX IF NOT EXISTS idx_return_requests_salesman_id ON return_requests(salesman_id);
CREATE INDEX IF NOT EXISTS idx_return_request_items_request_id ON return_request_items(return_request_id);
CREATE INDEX IF NOT EXISTS idx_master_product_product_name ON master_product(product_name);
