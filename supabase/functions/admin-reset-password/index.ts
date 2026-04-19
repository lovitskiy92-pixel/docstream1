import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabaseUrl = Deno.env.get('SUPABASE_URL') as string;
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') as string;
const adminClient = createClient(supabaseUrl, serviceRoleKey);

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { requestId, newPassword } = await req.json();

    if (!requestId || !newPassword) {
      throw new Error('Request ID and new password are required');
    }

    console.log('Processing password reset for request:', requestId);

    // Get the authorization header to verify admin
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    // Verify the user making the request
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await adminClient.auth.getUser(token);
    
    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    // Get the password reset request
    const { data: resetRequest, error: requestError } = await adminClient
      .from('password_reset_requests')
      .select('*')
      .eq('id', requestId)
      .single();

    if (requestError || !resetRequest) {
      throw new Error('Password reset request not found');
    }

    if (resetRequest.status !== 'pending') {
      throw new Error('This request has already been processed');
    }

    // Find user by email
    const { data: userData, error: findUserError } = await adminClient.auth.admin.listUsers();
    
    if (findUserError) {
      throw new Error('Failed to find user');
    }

    const targetUser = userData.users.find(u => u.email === resetRequest.email);
    
    if (!targetUser) {
      throw new Error('User not found');
    }

    // Update the user's password
    const { error: updateError } = await adminClient.auth.admin.updateUserById(
      targetUser.id,
      { password: newPassword }
    );

    if (updateError) {
      console.error('Error updating password:', updateError);
      throw updateError;
    }

    // Update the request status
    const { error: updateRequestError } = await adminClient
      .from('password_reset_requests')
      .update({
        status: 'completed',
        resolved_by: user.id,
        resolved_at: new Date().toISOString(),
        new_password: newPassword,
      })
      .eq('id', requestId);

    if (updateRequestError) {
      console.error('Error updating request status:', updateRequestError);
      throw updateRequestError;
    }

    console.log('Password reset completed successfully');

    return new Response(
      JSON.stringify({ success: true, message: 'Password reset successfully' }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error: any) {
    console.error('Error in admin-reset-password function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
