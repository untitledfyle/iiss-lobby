-- Add liked_by and likes columns for server-side like enforcement
ALTER TABLE public.forum_posts
ADD COLUMN IF NOT EXISTS liked_by jsonb NOT NULL DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS likes integer NOT NULL DEFAULT 0;

-- RPC: like a forum post once per authenticated user (idempotent)
-- Uses security definer to avoid client-side RLS complexity; restrict execution to authenticated via PostgREST
create or replace function public.like_forum_post(p_post_id uuid)
returns table (likes integer, liked_by jsonb)
language plpgsql
security definer
set search_path = public
as $$
DECLARE
  v_uid uuid;
  rows_updated integer;
BEGIN
  -- Require an authenticated user
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Only update if user has not liked before (idempotent)
  UPDATE public.forum_posts fp
  SET liked_by = coalesce(fp.liked_by,'[]'::jsonb) || to_jsonb(v_uid::text),
      likes    = fp.likes + 1
  WHERE fp.id = p_post_id
    AND NOT (coalesce(fp.liked_by,'[]'::jsonb) @> to_jsonb(ARRAY[v_uid::text]));

  GET DIAGNOSTICS rows_updated = ROW_COUNT;

  -- Return current state after potential update
  RETURN QUERY
  SELECT fp.likes, fp.liked_by
  FROM public.forum_posts fp
  WHERE fp.id = p_post_id;
END;
$$;

-- Optional: allow only authenticated to call via PostgREST
revoke all on function public.like_forum_post(uuid) from public;
grant execute on function public.like_forum_post(uuid) to authenticated;
