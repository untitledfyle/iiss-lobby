-- Storage bucket policies for achievements
-- First, make sure the achievements bucket exists
INSERT INTO storage.buckets (id, name, public) 
VALUES ('achievements', 'achievements', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing storage policies if they exist
DROP POLICY IF EXISTS "Allow authenticated users to view achievement images" ON storage.objects;
DROP POLICY IF EXISTS "Allow teachers and student council to upload achievement images" ON storage.objects;
DROP POLICY IF EXISTS "Allow teachers and student council to delete achievement images" ON storage.objects;

-- Policy to allow all authenticated users to view achievement images
CREATE POLICY "Allow authenticated users to view achievement images" ON storage.objects
    FOR SELECT
    TO authenticated
    USING (bucket_id = 'achievements');

-- Policy to allow teachers and student council to upload achievement images
CREATE POLICY "Allow teachers and student council to upload achievement images" ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'achievements' 
        AND (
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
    );

-- Policy to allow teachers and student council to delete achievement images
CREATE POLICY "Allow teachers and student council to delete achievement images" ON storage.objects
    FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'achievements' 
        AND (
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
    );

-- Alternative: Simple storage policies for immediate functionality
-- Uncomment this section if the role-based policies don't work:

/*
-- Simple storage policies for immediate functionality
DROP POLICY IF EXISTS "Allow authenticated users to view achievement images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to upload achievement images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete achievement images" ON storage.objects;

-- Simple policy for viewing achievement images (all authenticated users)
CREATE POLICY "Allow authenticated users to view achievement images" ON storage.objects
    FOR SELECT
    TO authenticated
    USING (bucket_id = 'achievements');

-- Simple policy for uploading achievement images (all authenticated users - you can restrict this later)
CREATE POLICY "Allow authenticated users to upload achievement images" ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'achievements');

-- Simple policy for deleting achievement images (all authenticated users - you can restrict this later)
CREATE POLICY "Allow authenticated users to delete achievement images" ON storage.objects
    FOR DELETE
    TO authenticated
    USING (bucket_id = 'achievements');
*/ 