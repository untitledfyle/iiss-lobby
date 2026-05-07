
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://izasdtbcnfbzealkxqrc.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6YXNkdGJjbmZiemVhbGt4cXJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgwODY0MzAsImV4cCI6MjA5MzY2MjQzMH0.q8kRRSg2jTYLqfvcT95hhcmN8udCGh54fVCB4iHmnbQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
