import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface MonobankWebhookData {
  invoiceId: string;
  status: string;
  amount: number;
  reference: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const rawBody = await req.text();
    console.log("Monobank webhook raw body:", rawBody);
    
    const webhookData: MonobankWebhookData = JSON.parse(rawBody);
    console.log("Monobank webhook parsed data:", JSON.stringify(webhookData, null, 2));

    if (webhookData.status === "success") {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
      );

      // Extract email, eventId, and optional promoCode from reference
      // Format: "timestamp-email-eventId" or "timestamp-email-eventId-promoCode"
      // eventId is a UUID with dashes, so we need special parsing
      const parts = webhookData.reference.split("-");
      console.log("Reference parts:", parts);
      
      const email = parts[1];
      // UUID format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx (5 parts separated by dashes)
      // parts[0] = timestamp, parts[1] = email, parts[2-6] = UUID parts
      const eventId = parts.slice(2, 7).join("-");
      const promoCode = parts.length > 7 ? parts.slice(7).join("-") : null;
      console.log("Extracted:", { email, eventId, promoCode });

      // Find all profiles with this email (handle duplicates safely)
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", email);

      console.log("Profiles lookup result:", { count: profiles?.length || 0, profilesError });

      if (profilesError || !profiles || profiles.length === 0) {
        console.error("No profiles found for email:", email, profilesError);
        // Acknowledge the webhook to avoid retries, but log for manual follow-up
        return new Response(
          JSON.stringify({ ok: true, note: "no profiles for email", email }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const profileIds = profiles.map((p: { id: string }) => p.id);

      // Update payment status to paid for any matching pending registrations
      const { data: updateData, error: updateError } = await supabase
        .from("event_registrations")
        .update({ payment_status: "paid" })
        .in("user_id", profileIds)
        .eq("event_id", eventId)
        .eq("payment_status", "pending")
        .select();

      console.log("Update result:", { updatedCount: updateData?.length || 0, updateError });

      if (updateError) {
        console.error("Error updating payment status:", updateError);
        throw updateError;
      }

      // If nothing was updated (no pending registration), create a new paid registration
      let insertedCount = 0;
      if (!updateData || updateData.length === 0) {
        // Avoid duplicates: check if a paid registration already exists
        const { data: existingPaid, error: existingError } = await supabase
          .from("event_registrations")
          .select("id")
          .in("user_id", profileIds)
          .eq("event_id", eventId)
          .eq("payment_status", "paid");

        if (existingError) {
          console.error("Error checking existing paid registration:", existingError);
        }

        if (!existingPaid || existingPaid.length === 0) {
          const { data: insertData, error: insertError } = await supabase
            .from("event_registrations")
            .insert(
              profileIds.map((pid: string) => ({
                event_id: eventId,
                user_id: pid,
                payment_status: "paid",
              }))
            )
            .select();

          if (insertError) {
            console.error("Error inserting paid registration:", insertError);
            throw insertError;
          }

          insertedCount = insertData?.length || 0;
          console.log("Inserted paid registrations:", insertedCount);
        } else {
          console.log("Paid registration already exists, skipping insert");
        }
      }

      if (updateError) {
        console.error("Error updating payment status:", updateError);
        throw updateError;
      }

      console.log(
        "Payment marked as paid for user_ids:", profileIds,
        "Updates:", updateData?.length
      );

      // If promo code was used, increment its usage counter if any registration was updated or inserted
      if (promoCode && (((updateData?.length || 0) + (insertedCount || 0)) > 0)) {
        console.log("Incrementing promo code usage:", promoCode);
        
        // Get current promo code data
        const { data: promoData, error: promoFetchError } = await supabase
          .from("promo_codes")
          .select("used_count")
          .eq("code", promoCode)
          .single();

        if (!promoFetchError && promoData) {
          const { error: promoError } = await supabase
            .from("promo_codes")
            .update({ used_count: promoData.used_count + 1 })
            .eq("code", promoCode);

          if (promoError) {
            console.error("Error incrementing promo code usage:", promoError);
          } else {
            console.log("Promo code usage incremented successfully");
          }
        } else {
          console.error("Error fetching promo code:", promoFetchError);
        }
      }
    }

    return new Response(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in monobank-webhook function:", error);
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message 
      }),
      {
        status: 500,
        headers: { 
          "Content-Type": "application/json", 
          ...corsHeaders 
        },
      }
    );
  }
};

serve(handler);