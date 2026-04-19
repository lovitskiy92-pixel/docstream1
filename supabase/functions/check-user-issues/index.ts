import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface UserIssue {
  user_id: string;
  email: string | null;
  issue_type: string;
  role: string | null;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting user issues check...");
    
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get all user_roles
    const { data: roles, error: rolesError } = await supabase
      .from('user_roles')
      .select('user_id, role');

    if (rolesError) {
      console.error("Error fetching roles:", rolesError);
      throw rolesError;
    }

    // Get all profiles
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, email, created_at');

    if (profilesError) {
      console.error("Error fetching profiles:", profilesError);
      throw profilesError;
    }

    const issues: UserIssue[] = [];
    
    // Find users with roles but no profile (CRITICAL)
    if (roles) {
      for (const role of roles) {
        const hasProfile = profiles?.some(p => p.id === role.user_id);
        if (!hasProfile) {
          issues.push({
            user_id: role.user_id,
            email: null,
            issue_type: 'no_profile',
            role: role.role
          });
        }
      }
    }

    // Find profiles without roles (WARNING)
    if (profiles) {
      for (const profile of profiles) {
        const hasRole = roles?.some(r => r.user_id === profile.id);
        if (!hasRole) {
          issues.push({
            user_id: profile.id,
            email: profile.email,
            issue_type: 'no_role',
            role: null
          });
        }
      }
    }

    console.log(`Found ${issues.length} user issues`);

    // Only send email if there are critical issues (no_profile)
    const criticalIssues = issues.filter(i => i.issue_type === 'no_profile');
    
    if (criticalIssues.length === 0) {
      console.log("No critical issues found, skipping email notification");
      return new Response(
        JSON.stringify({ 
          message: "No critical issues found",
          total_issues: issues.length,
          critical_issues: 0
        }), 
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Get admin emails
    const { data: admins, error: adminsError } = await supabase
      .from('user_roles')
      .select('user_id')
      .eq('role', 'admin');

    if (adminsError) {
      console.error("Error fetching admins:", adminsError);
      throw adminsError;
    }

    const adminEmails: string[] = [];
    if (admins) {
      for (const admin of admins) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('email')
          .eq('id', admin.user_id)
          .single();
        
        if (profile?.email) {
          adminEmails.push(profile.email);
        }
      }
    }

    if (adminEmails.length === 0) {
      console.warn("No admin emails found!");
      return new Response(
        JSON.stringify({ 
          message: "No admin emails to notify",
          critical_issues: criticalIssues.length 
        }), 
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Generate email HTML
    const emailHtml = generateEmailHtml(issues, criticalIssues.length);

    // Send email to all admins
    const emailPromises = adminEmails.map(email => 
      resend.emails.send({
        from: "Docstream Alerts <onboarding@resend.dev>",
        to: [email],
        subject: `🚨 Критичні проблеми з користувачами: ${criticalIssues.length}`,
        html: emailHtml,
      })
    );

    const emailResults = await Promise.allSettled(emailPromises);
    
    const successCount = emailResults.filter(r => r.status === 'fulfilled').length;
    const failCount = emailResults.filter(r => r.status === 'rejected').length;

    console.log(`Emails sent: ${successCount} succeeded, ${failCount} failed`);
    console.log("Email results:", emailResults);

    return new Response(
      JSON.stringify({ 
        message: "User issues check completed",
        total_issues: issues.length,
        critical_issues: criticalIssues.length,
        emails_sent: successCount,
        emails_failed: failCount,
        admin_count: adminEmails.length
      }), 
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );

  } catch (error: any) {
    console.error("Error in check-user-issues function:", error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        details: error.toString()
      }), 
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

function generateEmailHtml(issues: UserIssue[], criticalCount: number): string {
  const criticalIssues = issues.filter(i => i.issue_type === 'no_profile');
  const warningIssues = issues.filter(i => i.issue_type === 'no_role');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 30px;
          border-radius: 10px 10px 0 0;
          text-align: center;
        }
        .content {
          background: #f8f9fa;
          padding: 30px;
          border-radius: 0 0 10px 10px;
        }
        .alert {
          background: #fff3cd;
          border-left: 4px solid #ffc107;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .critical {
          background: #f8d7da;
          border-left: 4px solid #dc3545;
        }
        .stats {
          display: flex;
          justify-content: space-around;
          margin: 30px 0;
        }
        .stat {
          text-align: center;
          padding: 20px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .stat-number {
          font-size: 36px;
          font-weight: bold;
          color: #667eea;
        }
        .stat-label {
          font-size: 14px;
          color: #666;
          margin-top: 5px;
        }
        .issue-item {
          background: white;
          padding: 15px;
          margin: 10px 0;
          border-radius: 6px;
          border-left: 4px solid #dc3545;
        }
        .issue-item.warning {
          border-left-color: #ffc107;
        }
        .button {
          display: inline-block;
          padding: 12px 30px;
          background: #667eea;
          color: white;
          text-decoration: none;
          border-radius: 6px;
          margin-top: 20px;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🚨 Сповіщення про проблеми з користувачами</h1>
        <p>Docstream - Система моніторингу</p>
      </div>
      
      <div class="content">
        <div class="alert critical">
          <strong>⚠️ Виявлено критичні проблеми!</strong><br>
          Знайдено ${criticalCount} користувачів з критичними проблемами, які потребують негайного виправлення.
        </div>

        <div class="stats">
          <div class="stat">
            <div class="stat-number">${issues.length}</div>
            <div class="stat-label">Всього проблем</div>
          </div>
          <div class="stat">
            <div class="stat-number" style="color: #dc3545;">${criticalIssues.length}</div>
            <div class="stat-label">Критичні</div>
          </div>
          <div class="stat">
            <div class="stat-number" style="color: #ffc107;">${warningIssues.length}</div>
            <div class="stat-label">Попередження</div>
          </div>
        </div>

        ${criticalIssues.length > 0 ? `
          <h3 style="color: #dc3545;">🔴 Критичні проблеми (Немає профілю)</h3>
          ${criticalIssues.slice(0, 10).map(issue => `
            <div class="issue-item">
              <strong>User ID:</strong> ${issue.user_id.substring(0, 8)}...<br>
              <strong>Роль:</strong> ${issue.role || 'Невідомо'}<br>
              <strong>Email:</strong> ${issue.email || 'Невідомо'}<br>
              <em>Користувач має роль, але немає профілю - це блокує роботу системи!</em>
            </div>
          `).join('')}
          ${criticalIssues.length > 10 ? `<p><em>... і ще ${criticalIssues.length - 10} проблем</em></p>` : ''}
        ` : ''}

        ${warningIssues.length > 0 ? `
          <h3 style="color: #ffc107; margin-top: 30px;">⚠️ Попередження (Немає ролі)</h3>
          ${warningIssues.slice(0, 5).map(issue => `
            <div class="issue-item warning">
              <strong>User ID:</strong> ${issue.user_id.substring(0, 8)}...<br>
              <strong>Email:</strong> ${issue.email || 'Невідомо'}<br>
              <em>Користувач має профіль, але не призначено роль</em>
            </div>
          `).join('')}
          ${warningIssues.length > 5 ? `<p><em>... і ще ${warningIssues.length - 5} попереджень</em></p>` : ''}
        ` : ''}

        <div style="text-align: center; margin-top: 30px;">
          <a href="https://docsteeam.education/admin/diagnostics" class="button">
            Перейти до панелі діагностики
          </a>
        </div>

        <div class="alert" style="margin-top: 30px; border-left-color: #17a2b8; background: #d1ecf1;">
          <strong>💡 Рекомендації:</strong><br>
          1. Перейдіть до панелі діагностики<br>
          2. Перегляньте список користувачів з проблемами<br>
          3. Використайте кнопку "Виправити" для автоматичного вирішення<br>
          4. Критичні проблеми мають бути виправлені якнайшвидше
        </div>
      </div>

      <div class="footer">
        <p>Це автоматичне сповіщення від системи моніторингу Docstream</p>
        <p>Перевірка виконується кожні 30 хвилин</p>
        <p>Час: ${new Date().toLocaleString('uk-UA')}</p>
      </div>
    </body>
    </html>
  `;
}

serve(handler);