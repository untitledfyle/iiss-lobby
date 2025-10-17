-- Add content_type to achievements for filtering Achievements / Photos / Events
ALTER TABLE public.achievements
ADD COLUMN IF NOT EXISTS content_type text NOT NULL DEFAULT 'achievements';

-- Optional: constrain to known values (comment out if you prefer fully free text)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'achievements_content_type_check'
  ) THEN
    ALTER TABLE public.achievements
    ADD CONSTRAINT achievements_content_type_check
    CHECK (content_type IN ('achievements', 'photos', 'events'));
  END IF;
END$$;
