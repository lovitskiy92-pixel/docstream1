import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import React from 'npm:react@18.3.1';
import { Resend } from 'npm:resend@4.0.0';
import { renderAsync } from 'npm:@react-email/components@0.0.22';
import { PasswordRecoveryEmail } from './_templates/password-recovery.tsx';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const resend = new Resend(Deno.env.get('RESEND_API_KEY') as string);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabaseUrl = Deno.env.get('SUPABASE_URL') as string;
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') as string;
const adminClient = createClient(supabaseUrl, serviceRoleKey);

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, logoUrl } = await req.json();

    if (!email) {
      throw new Error('Email is required');
    }

    console.log('Generating password recovery link for:', email);

    // Використовуємо продакшн URL для редіректу
    const productionUrl = 'https://docstream.education';
    const redirectUrl = `${productionUrl}/reset-password`;
    
    console.log('Redirect URL:', redirectUrl);
    
    const { data: linkData, error: linkError } = await adminClient.auth.admin.generateLink({
      type: 'recovery',
      email,
      options: { 
        redirectTo: redirectUrl 
      },
    });

    console.log('generateLink response:', JSON.stringify(linkData));

    if (linkError) {
      console.error('Error generating recovery link:', linkError);
      throw linkError;
    }

    // Використовуємо properties.action_link напряму
    const resetLink = (linkData as any)?.properties?.action_link;

    if (!resetLink) {
      console.error('No action_link in response:', linkData);
      throw new Error('Failed to generate recovery link');
    }
    
    console.log('Recovery link generated:', resetLink);

    const html = await renderAsync(
      React.createElement(PasswordRecoveryEmail, {
        resetLink,
        userEmail: email,
        logoUrl,
      })
    );

    const { data, error } = await resend.emails.send({
      from: 'Docstream <noreply@docstream.education>',
      to: [email],
      subject: 'Відновлення пароля Docstream',
      html,
    });

    if (error) {
      console.error('Error sending email:', error);
      throw error;
    }

    console.log('Password recovery email sent:', data);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('Error in send-password-recovery function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});