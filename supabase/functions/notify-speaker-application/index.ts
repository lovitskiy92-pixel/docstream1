import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY") as string);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ApplicationData {
  full_name: string;
  email: string;
  phone?: string;
  specialty: string;
  education?: string;
  workplace?: string;
  experience: string;
  topics: string;
  motivation: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { application }: { application: ApplicationData } = await req.json();

    console.log("Sending speaker application notification:", application.email);

    // List of admin emails - можно вынести в env переменную если нужно
    const adminEmails = [
      "yuriilovitskiy1992@gmail.com",
      // Добавьте другие email админов здесь
    ];

    const html = `
      <div style="font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Oxygen,Ubuntu,Cantarell,'Fira Sans','Droid Sans','Helvetica Neue',sans-serif; padding:24px; background:#0a0a0a; color:#e0e0e0;">
        <div style="max-width:600px;margin:0 auto;background:#1a1a1a;border:1px solid #2a2a2a;border-radius:12px;padding:32px;">
          <div style="text-align:center;margin-bottom:24px;">
            <div style="color:#00ff88;font-size:32px;font-weight:bold">Docstream</div>
          </div>
          
          <h1 style="color:#fff;font-size:24px;font-weight:700;margin:0 0 24px;">Нова заявка на участь у якості спікера</h1>
          
          <div style="background:#0a0a0a;border:1px solid #2a2a2a;border-radius:8px;padding:20px;margin-bottom:16px;">
            <h2 style="color:#00ff88;font-size:18px;margin:0 0 16px;">Особиста інформація</h2>
            <table style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="padding:8px 0;color:#a0a0a0;width:40%;">ПІБ:</td>
                <td style="padding:8px 0;color:#fff;font-weight:500;">${application.full_name}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#a0a0a0;">Email:</td>
                <td style="padding:8px 0;color:#fff;font-weight:500;">${application.email}</td>
              </tr>
              ${application.phone ? `
              <tr>
                <td style="padding:8px 0;color:#a0a0a0;">Телефон:</td>
                <td style="padding:8px 0;color:#fff;font-weight:500;">${application.phone}</td>
              </tr>
              ` : ''}
              <tr>
                <td style="padding:8px 0;color:#a0a0a0;">Спеціальність:</td>
                <td style="padding:8px 0;color:#fff;font-weight:500;">${application.specialty}</td>
              </tr>
            </table>
          </div>

          ${application.education || application.workplace ? `
          <div style="background:#0a0a0a;border:1px solid #2a2a2a;border-radius:8px;padding:20px;margin-bottom:16px;">
            <h2 style="color:#00ff88;font-size:18px;margin:0 0 16px;">Професійна інформація</h2>
            ${application.education ? `
            <div style="margin-bottom:12px;">
              <div style="color:#a0a0a0;margin-bottom:4px;">Освіта:</div>
              <div style="color:#fff;">${application.education}</div>
            </div>
            ` : ''}
            ${application.workplace ? `
            <div>
              <div style="color:#a0a0a0;margin-bottom:4px;">Місце роботи:</div>
              <div style="color:#fff;">${application.workplace}</div>
            </div>
            ` : ''}
          </div>
          ` : ''}

          <div style="background:#0a0a0a;border:1px solid #2a2a2a;border-radius:8px;padding:20px;margin-bottom:16px;">
            <h2 style="color:#00ff88;font-size:18px;margin:0 0 16px;">Досвід та компетенції</h2>
            <div style="margin-bottom:16px;">
              <div style="color:#a0a0a0;margin-bottom:8px;font-weight:600;">Досвід роботи:</div>
              <div style="color:#fff;line-height:1.6;white-space:pre-line;">${application.experience}</div>
            </div>
            <div style="margin-bottom:16px;">
              <div style="color:#a0a0a0;margin-bottom:8px;font-weight:600;">Теми виступів:</div>
              <div style="color:#fff;line-height:1.6;white-space:pre-line;">${application.topics}</div>
            </div>
            <div>
              <div style="color:#a0a0a0;margin-bottom:8px;font-weight:600;">Мотивація:</div>
              <div style="color:#fff;line-height:1.6;white-space:pre-line;">${application.motivation}</div>
            </div>
          </div>

          <div style="text-align:center;margin-top:24px;padding-top:24px;border-top:1px solid #2a2a2a;">
            <p style="color:#a0a0a0;font-size:14px;margin:0;">
              Цей лист автоматично згенерований системою Docstream
            </p>
          </div>
        </div>
      </div>
    `;

    const { error: sendError } = await resend.emails.send({
      from: "Docstream <noreply@docstream.education>",
      to: adminEmails,
      subject: `Нова заявка спікера: ${application.full_name}`,
      html,
    });

    if (sendError) {
      console.error("Error sending email:", sendError);
      throw new Error("Failed to send notification email");
    }

    console.log("Notification email sent successfully");

    return new Response(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in notify-speaker-application:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
