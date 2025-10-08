-- Fix for RLS image upload issue
-- Step 1: Create the required email tables

-- Create teacher_emails table
CREATE TABLE IF NOT EXISTS public.teacher_emails (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create student_council_emails table
CREATE TABLE IF NOT EXISTS public.student_council_emails (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create admin_emails table
CREATE TABLE IF NOT EXISTS public.admin_emails (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 2: Add your admin email (replace with actual admin email)
INSERT INTO public.admin_emails (email)
VALUES ('your-admin-email@iiss.ae')
ON CONFLICT (email) DO NOTHING;

-- Step 3: Ensure achievements bucket exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('achievements', 'achievements', true)
ON CONFLICT (id) DO NOTHING;

-- Step 4: Drop existing policies and recreate them
DROP POLICY IF EXISTS "Allow authenticated users to view achievement images" ON storage.objects;
DROP POLICY IF EXISTS "Allow teachers and student council to upload achievement images" ON storage.objects;
DROP POLICY IF EXISTS "Allow teachers and student council to delete achievement images" ON storage.objects;

-- Policy for viewing achievement images (all authenticated users)
CREATE POLICY "Allow authenticated users to view achievement images" ON storage.objects
    FOR SELECT
    TO authenticated
    USING (bucket_id = 'achievements');

-- Policy for uploading achievement images (teachers, student council, and admins only)
CREATE POLICY "Allow teachers and student council to upload achievement images" ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'achievements'
        AND (
            EXISTS (
                SELECT 1 FROM auth.users
                WHERE (
                    (users.id = auth.uid())
                    AND ((users.email)::text IN (
                        SELECT teacher_emails.email FROM teacher_emails
                        UNION
                        SELECT student_council_emails.email FROM student_council_emails
                        UNION
                        SELECT admin_emails.email FROM admin_emails
                    ))
                )
            )
        )
    );

-- Policy for deleting achievement images (teachers, student council, and admins only)
CREATE POLICY "Allow teachers and student council to delete achievement images" ON storage.objects
    FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'achievements'
        AND (
            EXISTS (
                SELECT 1 FROM auth.users
                WHERE (
                    (users.id = auth.uid())
                    AND ((users.email)::text IN (
                        SELECT teacher_emails.email FROM teacher_emails
                        UNION
                        SELECT student_council_emails.email FROM student_council_emails
                        UNION
                        SELECT admin_emails.email FROM admin_emails
                    ))
                )
            )
        )
    );
