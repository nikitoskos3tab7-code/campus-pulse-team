import { createClient } from '@supabase/supabase-js';
const env = import.meta.env;
export const supabaseUrl = env.VITE_SUPABASE_URL || '';
export const supabaseKey = env.VITE_SUPABASE_PUBLISHABLE_KEY || '';
export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey && !supabaseUrl.includes('YOUR_PROJECT') && !supabaseKey.includes('YOUR_PUBLIC_KEY'));
export const supabase = supabaseConfigured ? createClient(supabaseUrl, supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
