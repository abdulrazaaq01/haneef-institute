'use server';

import { createClient } from '@/lib/supabase/server';

export async function assignUserRole(email: string, role: string) {
  const supabase = await createClient();

  // 1. Check if the user already exists in the profiles table or auth users
  const { data: profileData } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', email)
    .single();

  let userId = profileData?.id;

  // 2. If the user does not exist on the platform yet, invite them using Supabase Auth Admin
  if (!userId) {
    const { data: inviteData, error: inviteError } = await supabase.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/reset-password`,
    });

    if (inviteError || !inviteData.user) {
      return { success: false, message: `Failed to invite new user: ${inviteError?.message || 'Unknown error'}` };
    }

    userId = inviteData.user.id;
  }

  // 3. Assign or update their role in the user_roles table
  const { error: roleError } = await supabase
    .from('user_roles')
    .upsert({ user_id: userId, role }, { onConflict: 'user_id,role' });

  if (roleError) {
    return { success: false, message: roleError.message };
  }

  return { 
    success: true, 
    message: profileData 
      ? `Successfully granted ${role} to existing user ${email}!` 
      : `Successfully invited ${email} as a new user and assigned ${role}!` 
  };
}