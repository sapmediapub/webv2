import { createClient } from '@supabase/supabase-js'
import { Database } from '../supabase'

// Environment variables are injected into index.html via a script tag.
const env = (window as any).env || {};
const supabaseUrl = env.VITE_SUPABASE_URL || 'https://your-project-url.supabase.co'
const supabaseKey = env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY'

if (supabaseUrl === 'https://your-project-url.supabase.co' || supabaseKey === 'YOUR_SUPABASE_ANON_KEY') {
    console.warn("Supabase URL or Anon Key is not configured. Check the script tag in index.html.");
}

export const supabase = createClient<Database>(supabaseUrl, supabaseKey);