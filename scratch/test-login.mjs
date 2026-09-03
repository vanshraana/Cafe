import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yctyhewkobagkkhgkqgx.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InljdHloZXdrb2JhZ2traGdrcWd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMwNzcwNDcsImV4cCI6MjA5ODY1MzA0N30.HvjJT9fmPAdNCGu9jEQb1J9hDKldokBx8n5LOT_5rvA';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testLogin() {
  console.log('Testing Admin Auth Login...');
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'admin@brewandbean.com',
    password: 'Password123!',
  });

  if (error) {
    console.error('LOGIN ERROR:', error);
    process.exit(1);
  }

  console.log('LOGIN SUCCESS! User ID:', data.user.id, 'Email:', data.user.email);

  // Fetch profile role
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single();

  console.log('Profile loaded:', profile);
}

testLogin();
