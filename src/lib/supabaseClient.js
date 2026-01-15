
 import { createClient } from '@supabase/supabase-js';

 const supabaseUrl = 'https://oyxmzrbthqqcdfxydwxs.supabase.co'
 const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im95eG16cmJ0aHFxY2RmeHlkd3hzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4ODcwNjYsImV4cCI6MjA3NTQ2MzA2Nn0.EU1AGdKUfN5M3Lh_7lgl4yYACRYQK_fkSD7GArQaa38'

 export const supabase = createClient(supabaseUrl, supabaseKey);
