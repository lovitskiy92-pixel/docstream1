import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";
import * as React from "npm:react@18.3.1";
import { renderAsync } from "npm:@react-email/components@0.0.22";
import { NewEventNotificationEmail } from "./_templates/new-event.tsx";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Event {
  id: string;
  title: string;
  description?: string;
  event_date: string;
  event_type?: string;
  price?: number;
  cme_points?: number;
  speaker_id?: string;
}

interface Profile {
  id: string;
  full_name: string;
  email: string;
}

const handler = async (req: Request): Promise<Response> => {
  console.log("notify-new-event function called");

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { eventId } = await req.json();

    if (!eventId) {
      console.error("Event ID is required");
      return new Response(
        JSON.stringify({ error: "Event ID is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Processing notification for event: ${eventId}`);

    // Fetch event details
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("*")
      .eq("id", eventId)
      .single();

    if (eventError || !event) {
      console.error("Event not found:", eventError);
      return new Response(
        JSON.stringify({ error: "Event not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Event found: ${event.title}`);

    // Fetch speaker name if exists
    let speakerName: string | undefined;
    if (event.speaker_id) {
      const { data: speaker } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", event.speaker_id)
        .single();
      speakerName = speaker?.full_name;
    }

    // Fetch all users
    const { data: users, error: usersError } = await supabase
      .from("profiles")
      .select("id, full_name, email");

    if (usersError) {
      console.error("Error fetching users:", usersError);
      return new Response(
        JSON.stringify({ error: "Error fetching users" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Found ${users?.length || 0} users to notify`);

    // Format event details
    const eventDate = new Date(event.event_date);
    const formattedDate = eventDate.toLocaleDateString("uk-UA", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const formattedTime = eventDate.toLocaleTimeString("uk-UA", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const baseUrl = Deno.env.get("SITE_URL") || "https://docstream.lovable.app";
    const eventUrl = `${baseUrl}/events/${event.id}`;

    let emailsSent = 0;
    let emailsFailed = 0;

    // Send emails to all users
    for (const user of users || []) {
      if (!user.email) {
        console.log(`Skipping user ${user.id} - no email`);
        continue;
      }

      try {
        const html = await renderAsync(
          React.createElement(NewEventNotificationEmail, {
            userName: user.full_name || "Шановний користувач",
            eventTitle: event.title,
            eventDate: formattedDate,
            eventTime: formattedTime,
            eventType: event.event_type || "Онлайн",
            eventDescription: event.description?.substring(0, 200) || undefined,
            speakerName,
            cmePoints: event.cme_points,
            price: event.price,
            eventUrl,
          })
        );

        const { error: emailError } = await resend.emails.send({
          from: "Docstream <onboarding@resend.dev>",
          to: [user.email],
          subject: `🎓 Новий захід: ${event.title}`,
          html,
        });

        if (emailError) {
          console.error(`Failed to send email to ${user.email}:`, emailError);
          emailsFailed++;
        } else {
          console.log(`Email sent to ${user.email}`);
          emailsSent++;
        }

        // Small delay to avoid rate limiting
        await new Promise((resolve) => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Error sending email to ${user.email}:`, error);
        emailsFailed++;
      }
    }

    console.log(`Notification complete: ${emailsSent} sent, ${emailsFailed} failed`);

    return new Response(
      JSON.stringify({
        success: true,
        emailsSent,
        emailsFailed,
        totalUsers: users?.length || 0,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in notify-new-event function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);
