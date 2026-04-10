import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ifaxvlzizpijybawhesz.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlmYXh2bHppenBpanliYXdoZXN6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2Nzk5MjAsImV4cCI6MjA5MDI1NTkyMH0.sm0xylNLyi3wMt_S3jauDbeL2U3roSk5OIJmUzb8A7Y'

export const supabase = createClient(supabaseUrl, supabaseKey)