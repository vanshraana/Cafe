async function testNodeFetch() {
  console.log('Testing Node native fetch...');
  try {
    const res = await fetch('https://yctyhewkobagkkhgkqgx.supabase.co/rest/v1/', {
      headers: {
        apikey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InljdHloZXdrb2JhZ2traGdrcWd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMwNzcwNDcsImV4cCI6MjA5ODY1MzA0N30.HvjJT9fmPAdNCGu9jEQb1J9hDKldokBx8n5LOT_5rvA',
      },
    });
    console.log('STATUS:', res.status);
    const text = await res.text();
    console.log('BODY:', text.slice(0, 100));
  } catch (err) {
    console.error('FETCH ERROR:', err);
  }
}

testNodeFetch();
