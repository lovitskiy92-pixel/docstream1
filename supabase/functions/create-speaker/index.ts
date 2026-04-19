import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.75.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    // Create admin client
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Get user from authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token);

    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    // Check if user is admin
    const { data: roles, error: rolesError } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .single();

    if (rolesError || !roles) {
      throw new Error('Only admins can create speakers');
    }

    const { email, password, full_name, phone, specialty_id, bio, avatar_url } = await req.json();

    if (!email || !password || !full_name) {
      throw new Error('Missing required fields: email, password, full_name');
    }

    console.log('Creating speaker:', { email, full_name });

    // Create user with admin API - pass required metadata to satisfy handle_new_user trigger
    // We pass the speaker data as metadata so the trigger creates a valid profile
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: full_name,
        phone: phone || 'N/A',
        date_of_birth: '1990-01-01', // Default date for speakers
        specialty_id: specialty_id || null,
        education: 'N/A',
        workplace: 'N/A',
        position: 'Лектор',
      },
    });

    if (authError) {
      console.error('Auth error:', authError);
      throw authError;
    }

    if (!authData.user) {
      throw new Error('Failed to create user');
    }

    const userId = authData.user.id;
    console.log('User created:', userId);

    // The handle_new_user trigger should have created the profile with basic data
    // Now update it with speaker-specific fields (bio, avatar_url, correct specialty)
    // Also clear education and workplace as speakers don't need these fields displayed
    console.log('Updating profile with speaker data');
    const { error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({
        bio: bio || null,
        avatar_url: avatar_url || null,
        specialty_id: specialty_id || null,
        phone: phone || null,
        education: null,
        workplace: null,
      })
      .eq('id', userId);

    if (updateError) {
      console.error('Profile update error:', updateError);
      throw updateError;
    }

    console.log('Profile updated');

    // Check if lecturer role already exists
    const { data: existingRole } = await supabaseAdmin
      .from('user_roles')
      .select('id')
      .eq('user_id', userId)
      .eq('role', 'lecturer')
      .single();

    if (!existingRole) {
      // Add lecturer role
      const { error: roleError } = await supabaseAdmin
        .from('user_roles')
        .insert([{ user_id: userId, role: 'lecturer' }]);

      if (roleError) {
        console.error('Role error:', roleError);
        throw roleError;
      }
      console.log('Lecturer role added');
    } else {
      console.log('Lecturer role already exists');
    }

    return new Response(
      JSON.stringify({ success: true, user_id: userId }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
