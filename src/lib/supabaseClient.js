
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jinfvbytudnfhhiecbjk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImppbmZ2Ynl0dWRuZmhoaWVjYmprIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk2OTUyMTUsImV4cCI6MjA2NTI3MTIxNX0.AX4FrKVYf_c5zZ6_nN0tkmB9TxfQLmT7vcVpI4lAcYU';

console.log('Supabase URL:', supabaseUrl);
console.log('Supabase Anon Key:', supabaseAnonKey ? 'Present' : 'Missing');

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Test the connection
supabase.auth.getSession().then(({ data, error }) => {
  if (error) {
    console.error('Supabase connection error:', error);
  } else {
    console.log('Supabase connected successfully');
  }
});
