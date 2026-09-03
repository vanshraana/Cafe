import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const url = request.nextUrl.clone();
  const pathname = url.pathname;

  // Protect /admin and /kitchen routes
  if (pathname.startsWith('/admin') || pathname.startsWith('/kitchen')) {
    if (!user) {
      url.pathname = '/login';
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }

    // Fetch user profile role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_active')
      .eq('id', user.id)
      .single();

    if (!profile || !profile.is_active) {
      url.pathname = '/login';
      url.searchParams.set('error', 'unauthorized');
      return NextResponse.redirect(url);
    }

    // Role level check
    const role = profile.role;

    if (pathname.startsWith('/admin')) {
      if (role !== 'ADMIN' && role !== 'MANAGER') {
        // Kitchen or staff trying to access admin is redirected to kitchen
        url.pathname = '/kitchen';
        return NextResponse.redirect(url);
      }
    } else if (pathname.startsWith('/kitchen')) {
      if (role !== 'KITCHEN' && role !== 'STAFF' && role !== 'MANAGER' && role !== 'ADMIN') {
        url.pathname = '/login';
        return NextResponse.redirect(url);
      }
    }
  }

  // Redirect authenticated users away from /login
  if (pathname === '/login' && user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role === 'ADMIN' || profile?.role === 'MANAGER') {
      url.pathname = '/admin';
      return NextResponse.redirect(url);
    } else if (profile?.role === 'KITCHEN' || profile?.role === 'STAFF') {
      url.pathname = '/kitchen';
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}
