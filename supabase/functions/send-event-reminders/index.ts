import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.75.0";
import { Resend } from "npm:resend@4.0.0";
import React from 'npm:react@18.3.1';
import { renderAsync } from 'npm:@react-email/components@0.0.22';
import { EventReminderEmail } from './_templates/event-reminder.tsx';

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Event {
  id: string;
  title: string;
  event_date: string;
  event_type: string;
  location: string;
}

interface Registration {
  user_id: string;
  profiles: {
    email: string;
    full_name: string;
  };
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  console.log("Starting event reminders job...");

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Calculate time range: 1 hour from now (±5 minutes for tolerance)
    const now = new Date();
    const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);
    const startRange = new Date(oneHourFromNow.getTime() - 5 * 60 * 1000);
    const endRange = new Date(oneHourFromNow.getTime() + 5 * 60 * 1000);

    console.log(`Looking for events between ${startRange.toISOString()} and ${endRange.toISOString()}`);

    // Find events starting in approximately 1 hour
    const { data: upcomingEvents, error: eventsError } = await supabase
      .from("events")
      .select("id, title, event_date, event_type, location")
      .eq("status", "upcoming")
      .gte("event_date", startRange.toISOString())
      .lte("event_date", endRange.toISOString());

    if (eventsError) {
      console.error("Error fetching events:", eventsError);
      throw eventsError;
    }

    console.log(`Found ${upcomingEvents?.length || 0} upcoming events`);

    if (!upcomingEvents || upcomingEvents.length === 0) {
      return new Response(
        JSON.stringify({ message: "No events starting in 1 hour", count: 0 }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let totalSent = 0;

    // Process each event
    for (const event of upcomingEvents as Event[]) {
      console.log(`Processing event: ${event.title} (${event.id})`);

      // Get all paid registrations for this event
      const { data: registrations, error: regError } = await supabase
        .from("event_registrations")
        .select(`
          user_id,
          profiles!inner (
            email,
            full_name
          )
        `)
        .eq("event_id", event.id)
        .eq("payment_status", "paid");

      if (regError) {
        console.error(`Error fetching registrations for event ${event.id}:`, regError);
        continue;
      }

      console.log(`Found ${registrations?.length || 0} paid registrations for event ${event.title}`);

      for (const registration of (registrations as Registration[]) || []) {
        try {
          // Check if reminder was already sent
          const { data: existingReminder, error: reminderCheckError } = await supabase
            .from("event_reminders")
            .select("id")
            .eq("event_id", event.id)
            .eq("user_id", registration.user_id)
            .maybeSingle();

          if (reminderCheckError) {
            console.error(`Error checking reminder status:`, reminderCheckError);
            continue;
          }

          if (existingReminder) {
            console.log(`Reminder already sent to ${registration.profiles.email} for event ${event.title}`);
            continue;
          }

          // Format event date and time
          const eventDate = new Date(event.event_date);
          const dateFormatted = eventDate.toLocaleDateString("uk-UA", {
            day: "numeric",
            month: "long",
            year: "numeric",
          });
          const timeFormatted = eventDate.toLocaleTimeString("uk-UA", {
            hour: "2-digit",
            minute: "2-digit",
          });

          // Generate event URL
          const eventUrl = `${Deno.env.get("SUPABASE_URL")?.replace("https://yvrulactdabmaojranct.supabase.co", "https://app.docstream.com")}/events/${event.id}`;

          // Render email template
          const html = await renderAsync(
            React.createElement(EventReminderEmail, {
              userName: registration.profiles.full_name,
              eventTitle: event.title,
              eventDate: dateFormatted,
              eventTime: timeFormatted,
              eventType: event.event_type || "Майстер-клас",
              eventLocation: event.location || undefined,
              eventUrl: eventUrl,
            })
          );

          // Send reminder email
          const emailResponse = await resend.emails.send({
            from: "Docstream <onboarding@resend.dev>",
            to: [registration.profiles.email],
            subject: `Нагадування: ${event.title} починається через годину`,
            html: html,
          });

          console.log(`Email sent to ${registration.profiles.email}:`, emailResponse);

          // Record that reminder was sent
          const { error: reminderError } = await supabase
            .from("event_reminders")
            .insert({
              event_id: event.id,
              user_id: registration.user_id,
              email_sent_to: registration.profiles.email,
            });

          if (reminderError) {
            console.error(`Error recording reminder:`, reminderError);
          } else {
            totalSent++;
            console.log(`Reminder sent successfully to ${registration.profiles.email}`);
          }
        } catch (error) {
          console.error(`Error sending reminder to ${registration.profiles.email}:`, error);
        }
      }
    }

    console.log(`Job completed. Sent ${totalSent} reminders.`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Sent ${totalSent} reminders`,
        eventsProcessed: upcomingEvents.length,
        remindersSent: totalSent
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Error in send-event-reminders function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
