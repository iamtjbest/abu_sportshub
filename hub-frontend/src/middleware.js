import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-supabase-anon-key')
);

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (!isSupabaseConfigured) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request: { headers: request.headers } });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isProtectedRoute =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/committee') ||
    pathname.startsWith('/ambassador') ||
    pathname.startsWith('/faculty-portal') ||
    pathname.startsWith('/register');

  if (!user && isProtectedRoute) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  if (user && isProtectedRoute) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, approval_status')
      .eq('id', user.id)
      .maybeSingle();

    const role = profile?.role || 'student';
    const approvalStatus = profile?.approval_status || 'approved';

    if (
      (role === 'faculty_dos' || role === 'faculty_ambassador') &&
      approvalStatus !== 'approved'
    ) {
      return NextResponse.redirect(new URL('/pending-approval', request.url));
    }

    if (pathname.startsWith('/admin') || pathname.startsWith('/committee')) {
      if (role !== 'super_admin') {
        return NextResponse.redirect(new URL('/forbidden', request.url));
      }
    }

    if (pathname.startsWith('/ambassador') || pathname.startsWith('/faculty-portal')) {
      if (role !== 'faculty_dos' && role !== 'faculty_ambassador' && role !== 'super_admin') {
        return NextResponse.redirect(new URL('/forbidden', request.url));
      }
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/committee/:path*',
    '/ambassador/:path*',
    '/faculty-portal/:path*',
    '/register/:path*',
  ],
};
