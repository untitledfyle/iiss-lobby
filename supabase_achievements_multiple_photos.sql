-- Modify achievements table to support multiple photos and layout
ALTER TABLE public.achievements 
ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS layout_type TEXT DEFAULT 'grid' CHECK (layout_type IN ('grid', 'carousel', 'masonry', 'single')),
ADD COLUMN IF NOT EXISTS title TEXT,
ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'general';

-- Update existing achievements to migrate single image to images array
UPDATE public.achievements 
SET images = jsonb_build_array(
    jsonb_build_object(
        'url', image_url,
        'alt', 'Achievement image',
        'order', 0
    )
)
WHERE images IS NULL OR images = '[]';

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_achievements_layout ON public.achievements(layout_type);
CREATE INDEX IF NOT EXISTS idx_achievements_category ON public.achievements(category);

-- Update RLS policies to include new columns
DROP POLICY IF EXISTS "Allow authenticated users to insert achievements" ON public.achievements;
DROP POLICY IF EXISTS "Allow authenticated users to update achievements" ON public.achievements;

CREATE POLICY "Allow authenticated users to insert achievements" ON public.achievements
    FOR INSERT TO authenticated 
    WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update achievements" ON public.achievements
    FOR UPDATE TO authenticated 
    USING (true) 
    WITH CHECK (true); 