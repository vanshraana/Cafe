import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = LoginSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email and password.' },
        { status: 400 }
      );
    }

    const { email, password } = validation.data;
    const supabase = await createClient();

    // Sign in via server client
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      console.error('Server auth login error:', error);
      return NextResponse.json(
        { success: false, error: error?.message || 'Invalid email or password.' },
        { status: 401 }
      );
    }

    // Fetch user profile role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_active')
      .eq('id', data.user.id)
      .single();

    if (!profile || !profile.is_active) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { success: false, error: 'Your account is inactive or unauthorized.' },
        { status: 403 }
      );
    }

    const role = profile.role;
    let redirectUrl = '/';

    if (role === 'ADMIN' || role === 'MANAGER') {
      redirectUrl = '/admin';
    } else if (role === 'KITCHEN' || role === 'STAFF') {
      redirectUrl = '/kitchen';
    }

    return NextResponse.json({
      success: true,
      role,
      redirectUrl,
    });
  } catch (err: unknown) {
    console.error('Login API error:', err);
    return NextResponse.json(
      { success: false, error: 'Server authentication error. Please try again.' },
      { status: 500 }
    );
  }
}
