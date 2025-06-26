-- Create email configuration tables for RLS policies
CREATE TABLE IF NOT EXISTS public.teacher_emails (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS public.student_council_emails (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS public.admin_emails (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL
);

-- Insert the emails from your config files
INSERT INTO public.teacher_emails (email) VALUES
    ('teacher1@iiss.ae'),
    ('principal@iiss.ae'),
    ('another.teacher@iiss.ae'),
    ('comp.janathul@iiss.ae'),
    ('s12854@iiss.ae')
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.student_council_emails (email) VALUES
    ('16762@iiss.ae'),
    ('s16762@iiss.ae'),
    ('sunaj.viceprincipal@iiss.ae')
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.admin_emails (email) VALUES
    ('admin@iiss.ae'),
    ('principal@iiss.ae')
ON CONFLICT (email) DO NOTHING;

-- Enable RLS on achievements table (if not already enabled)
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow all authenticated users to read achievements" ON public.achievements;
DROP POLICY IF EXISTS "Allow teachers and student council to insert achievements" ON public.achievements;
DROP POLICY IF EXISTS "Allow teachers and student council to update achievements" ON public.achievements;
DROP POLICY IF EXISTS "Allow teachers and student council to delete achievements" ON public.achievements;

-- Policy to allow all authenticated users to read achievements
CREATE POLICY "Allow all authenticated users to read achievements" ON public.achievements
    FOR SELECT
    TO authenticated
    USING (true);

-- Policy to allow teachers and student council to insert achievements
CREATE POLICY "Allow teachers and student council to insert achievements" ON public.achievements
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND (
                auth.users.email IN (
                    SELECT email FROM public.teacher_emails 
                    UNION 
                    SELECT email FROM public.student_council_emails
                    UNION
                    SELECT email FROM public.admin_emails
                )
            )
        )
    );

-- Policy to allow teachers and student council to update achievements
CREATE POLICY "Allow teachers and student council to update achievements" ON public.achievements
    FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND (
                auth.users.email IN (
                    SELECT email FROM public.teacher_emails 
                    UNION 
                    SELECT email FROM public.student_council_emails
                    UNION
                    SELECT email FROM public.admin_emails
                )
            )
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND (
                auth.users.email IN (
                    SELECT email FROM public.teacher_emails 
                    UNION 
                    SELECT email FROM public.student_council_emails
                    UNION
                    SELECT email FROM public.admin_emails
                )
            )
        )
    );

-- Policy to allow teachers and student council to delete achievements
CREATE POLICY "Allow teachers and student council to delete achievements" ON public.achievements
    FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND (
                auth.users.email IN (
                    SELECT email FROM public.teacher_emails 
                    UNION 
                    SELECT email FROM public.student_council_emails
                    UNION
                    SELECT email FROM public.admin_emails
                )
            )
        )
    );

-- Alternative: If the above policies don't work, use these simpler ones
-- Uncomment the section below if you need a quick fix:

/*
-- Simple policies for immediate functionality
DROP POLICY IF EXISTS "Allow authenticated users to read achievements" ON public.achievements;
DROP POLICY IF EXISTS "Allow authenticated users to insert achievements" ON public.achievements;
DROP POLICY IF EXISTS "Allow authenticated users to update achievements" ON public.achievements;
DROP POLICY IF EXISTS "Allow authenticated users to delete achievements" ON public.achievements;

-- Simple policy for reading achievements (all authenticated users)
CREATE POLICY "Allow authenticated users to read achievements" ON public.achievements
    FOR SELECT
    TO authenticated
    USING (true);

-- Simple policy for inserting achievements (all authenticated users - you can restrict this later)
CREATE POLICY "Allow authenticated users to insert achievements" ON public.achievements
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- Simple policy for updating achievements (all authenticated users - you can restrict this later)
CREATE POLICY "Allow authenticated users to update achievements" ON public.achievements
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Simple policy for deleting achievements (all authenticated users - you can restrict this later)
CREATE POLICY "Allow authenticated users to delete achievements" ON public.achievements
    FOR DELETE
    TO authenticated
    USING (true);
*/ 