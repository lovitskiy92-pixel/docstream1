import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.75.0";
import { Resend } from "npm:resend@4.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, password, logoUrl } = await req.json();

    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify password by attempting to sign in
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      console.error('Password verification failed:', signInError);
      return new Response(
        JSON.stringify({ error: 'Invalid email or password' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('Password verified successfully for:', email);

    // Password is correct, now generate OTP and send brand email via Resend
    const { data: linkData, error: linkError } = await supabase.auth.admin.generateLink({
      type: 'magiclink' as any,
      email,
      options: {
        redirectTo: Deno.env.get('SITE_URL') || undefined,
      },
    } as any);

    if (linkError) {
      console.error('Error generating link:', linkError);
      throw new Error('Failed to generate verification code');
    }

    const anyData: any = linkData || {};
    const token: string = anyData.email_otp || anyData.token || anyData.properties?.email_otp || anyData.properties?.token;
    const actionLink: string | undefined = anyData.action_link;

    if (!token && !actionLink) {
      console.error('No token/action_link in generateLink response:', linkData);
      throw new Error('Failed to generate verification code');
    }

    const resend = new Resend(Deno.env.get('RESEND_API_KEY') as string);

    const html = `
      <div style="font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Oxygen,Ubuntu,Cantarell,'Fira Sans','Droid Sans','Helvetica Neue',sans-serif; padding:24px; background:#0a0a0a; color:#e0e0e0;">
        <div style="max-width:600px;margin:0 auto;background:#1a1a1a;border:1px solid #2a2a2a;border-radius:12px;">
          <div style="text-align:center;padding:32px 24px;">
            ${logoUrl ? `<img src="${logoUrl}" alt="Docstream" style="max-width:180px;height:auto;" />` : `<div style=\"color:#00ff88;font-size:32px;font-weight:bold\">Docstream</div>`}
          </div>
          <h1 style="color:#fff;font-size:24px;font-weight:700;margin:0 0 16px;padding:0 24px;">Вхід до системи</h1>
          <p style="padding:0 24px;margin:0 0 16px;">Ви запросили вхід до Docstream з email <b>${email}</b>.</p>
          <div style="text-align:center;padding:16px 24px;">
            <div style="display:inline-block;padding:16px 24px;border:2px solid #00ff88;border-radius:12px;color:#00ff88;font-size:36px;letter-spacing:6px;font-weight:700;">${token || '******'}</div>
          </div>
          ${actionLink ? `<div style=\"text-align:center;padding:8px 24px 24px\"><a href=\"${actionLink}\" style=\"background:#00ff88;color:#0a0a0a;text-decoration:none;padding:12px 16px;border-radius:8px;font-weight:700\" target=\"_blank\">Увійти за посиланням</a></div>` : ''}
          <p style="padding:0 24px 24px;color:#a0a0a0;">Код дійсний протягом 60 хвилин. Якщо ви не надсилали цей запит, проігноруйте лист.</p>
        </div>
      </div>`;

    const { error: sendError } = await resend.emails.send({
      from: 'Docstream <noreply@docstream.education>',
      to: [email],
      subject: 'Код для входу в Docstream',
      html,
    });

    if (sendError) {
      console.error('Error sending email:', sendError);
      throw new Error('Failed to send verification email');
    }

    console.log('Custom OTP email sent successfully to:', email);

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Password verified. Docstream code sent to email.'
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error: any) {
    console.error('Error in verify-password-and-send-otp:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
