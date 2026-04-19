import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import React from 'npm:react@18.3.1';
import { Resend } from 'npm:resend@4.0.0';
import { renderAsync } from 'npm:@react-email/components@0.0.22';
import { OtpEmail } from './_templates/otp.tsx';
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
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, password, type, logoUrl, redirectTo, userData } = await req.json();

    if (!email || !type) {
      throw new Error('Email and type are required');
    }

    if (!['magiclink', 'signup', 'recovery'].includes(type)) {
      throw new Error('Invalid type');
    }

    // Для signup потрібен пароль
    if (type === 'signup' && !password) {
      throw new Error('Password is required for signup');
    }

    // Для magiclink перевіряємо, чи користувач вже існує
    if (type === 'magiclink') {
      const { data: existingUser, error: userCheckError } = await adminClient.auth.admin.listUsers();
      
      if (userCheckError) {
        console.error('Error checking user existence:', userCheckError);
        throw new Error('Failed to verify user');
      }

      const userExists = existingUser?.users?.some(user => user.email === email);
      
      if (!userExists) {
        throw new Error('User not registered. Please sign up first.');
      }
    }

    console.log(`Generating ${type} OTP for:`, email);

    const generateLinkParams: any = {
      type: type as any,
      email,
      options: {
        redirectTo: redirectTo || Deno.env.get('SITE_URL') || undefined,
      },
    };

    // Додаємо пароль та userData для signup
    if (type === 'signup' && password) {
      generateLinkParams.password = password;
      if (userData) {
        generateLinkParams.options.data = userData;
      }
    }

    const { data: linkData, error: linkError } = await adminClient.auth.admin.generateLink(generateLinkParams);

    if (linkError) {
      console.error('Error generating link:', linkError);
      throw linkError;
    }

    const anyData: any = linkData || {};
    const token: string = anyData.email_otp || anyData.token || anyData.properties?.email_otp || anyData.properties?.token;
    const actionLink: string | undefined = anyData.action_link;

    if (!token && !actionLink) {
      console.error('No token/action_link in generateLink response:', linkData);
      throw new Error('Failed to generate OTP');
    }

    const html = await renderAsync(
      React.createElement(OtpEmail, {
        token: token || '******',
        userEmail: email,
        type,
        logoUrl,
        actionLink,
      })
    );

    const subjects = {
      signup: 'Підтвердження реєстрації Docstream',
      magiclink: 'Код для входу в Docstream',
      recovery: 'Відновлення пароля Docstream',
    } as const;

    const { data, error } = await resend.emails.send({
      from: 'Docstream <noreply@docstream.education>',
      to: [email],
      subject: subjects[type as keyof typeof subjects] || 'Docstream OTP',
      html,
    });

    if (error) {
      console.error('Error sending email:', error);
      throw error;
    }

    console.log('OTP email sent successfully:', data);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('Error in send-otp function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});