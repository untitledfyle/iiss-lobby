
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jinfvbytudnfhhiecbjk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImppbmZ2Ynl0dWRuZmhoaWVjYmprIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk2OTUyMTUsImV4cCI6MjA2NTI3MTIxNX0.AX4FrKVYf_c5zZ6_nN0tkmB9TxfQLmT7vcVpI4lAcYU';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
