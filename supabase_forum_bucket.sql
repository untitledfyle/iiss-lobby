-- Create forum storage bucket and policies (restricted to teachers/student council/admins only)
INSERT INTO storage.buckets (id, name, public)
VALUES ('forum', 'forum', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to view forum images
CREATE POLICY "Allow authenticated users to view forum images" ON storage.objects
    FOR SELECT
    TO authenticated
    USING (bucket_id = 'forum');

-- Allow teachers, student council, and admins to upload forum images
CREATE POLICY "Allow authorized users to upload forum images" ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (
        (bucket_id = 'forum'::text) 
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

-- Allow teachers, student council, and admins to delete forum images
CREATE POLICY "Allow authorized users to delete forum images" ON storage.objects
    FOR DELETE
    TO authenticated
    USING (
        (bucket_id = 'forum'::text) 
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
