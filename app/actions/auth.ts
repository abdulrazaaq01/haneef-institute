'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function requestPasswordReset(formData: FormData) {
  const email = formData.get('email') as string;
  const supabase = await createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/reset-password`,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  return { success: true, message: 'Password reset link sent to your email.' };
}
export async function login(formData: FormData) {
  const supabase = await createClient();

  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');

  if (!email || !password) {
    return redirect('/login?error=' + encodeURIComponent('Please fill in all fields.'));
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return redirect('/login?error=' + encodeURIComponent(error.message));
  }

  // Check assigned roles
  const { data: roles } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', data.user.id);

  const userRoles = roles?.map((r) => r.role) || [];

  // Route based on roles
  if (userRoles.includes('IT_TEAM')) {
    return redirect('/admin/it');
  }
  if (userRoles.includes('TUTOR')) {
    return redirect('/admin/tutors');
  }
  if (userRoles.includes('TREASURER')) {
    return redirect('/admin/finance');
  }

  // Default student / general user lands on home page with active session
  return redirect('/');
}
export async function signup(formData: FormData) {
  const supabase = await createClient();

  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');
  const fullName = String(formData.get('fullName') || '').trim();

  if (!email || !password || !fullName) {
    return redirect('/signup?error=' + encodeURIComponent('All fields are required.'));
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      return redirect('/signup?error=' + encodeURIComponent(error.message));
    }

    if (data.session) {
      return redirect('/'); // Changed from /portal to / so they land on the home page
    }

    // If email confirmation is active on Supabase
    return redirect('/login?message=' + encodeURIComponent('Account created successfully. Please log in.'));
  } catch (err: any) {
    if (err?.message?.includes('NEXT_REDIRECT') || err?.digest?.includes('NEXT_REDIRECT')) {
      throw err;
    }
    return redirect('/signup?error=' + encodeURIComponent('An unexpected server error occurred.'));
  }
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login?message=' + encodeURIComponent('You have been logged out.'));
}
export async function updatePassword(formData: FormData) {
  const password = formData.get('password') as string;
  const supabase = await createClient();

  const { error } = await supabase.auth.updateUser({
    password: password,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  return { success: true, message: 'Password updated successfully. You can now log in.' };
}