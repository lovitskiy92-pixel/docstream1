import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PaymentRequest {
  amount: number;
  originalAmount: number;
  discountPercent: number;
  promoCode: string | null;
  courseTitle: string;
  email: string;
  name: string;
  eventId: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { amount, originalAmount, discountPercent, promoCode, courseTitle, email, name, eventId }: PaymentRequest = await req.json();
    
    console.log("Creating Monobank payment:", { 
      amount, 
      originalAmount, 
      discountPercent, 
      promoCode, 
      courseTitle, 
      email, 
      name, 
      eventId 
    });

    const MONOBANK_TOKEN = Deno.env.get("MONOBANK_TOKEN");
    if (!MONOBANK_TOKEN) {
      throw new Error("MONOBANK_TOKEN not configured");
    }

    // Convert amount to kopiykas (Monobank requires amount in kopiykas)
    const amountInKopiykas = Math.round(amount * 100);

    // Build destination message
    let destination = `Оплата курсу: ${courseTitle}`;
    if (discountPercent > 0) {
      destination += ` (знижка ${discountPercent}%)`;
    }

    // Build comment
    let comment = `Покупець: ${name} (${email})`;
    if (promoCode) {
      comment += `. Промокод: ${promoCode}`;
    }
    if (originalAmount && originalAmount !== amount) {
      comment += `. Початкова ціна: ${originalAmount} грн, знижка: ${(originalAmount - amount).toFixed(2)} грн`;
    }

    // Create invoice via Monobank API
    const monobankResponse = await fetch("https://api.monobank.ua/api/merchant/invoice/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Token": MONOBANK_TOKEN,
      },
      body: JSON.stringify({
        amount: amountInKopiykas,
        merchantPaymInfo: {
          reference: promoCode 
            ? `${Date.now()}-${email}-${eventId}-${promoCode}`
            : `${Date.now()}-${email}-${eventId}`,
          destination,
          comment,
          customerEmails: [email],
        },
        redirectUrl: `${req.headers.get("origin") || "https://lovable.app"}/payment-success?eventId=${eventId}`,
        webHookUrl: "https://yvrulactdabmaojranct.supabase.co/functions/v1/monobank-webhook",
      }),
    });

    if (!monobankResponse.ok) {
      const errorText = await monobankResponse.text();
      console.error("Monobank API error:", errorText);
      throw new Error(`Monobank API error: ${monobankResponse.status}`);
    }

    const invoiceData = await monobankResponse.json();
    console.log("Monobank invoice created:", invoiceData);

    return new Response(
      JSON.stringify({
        success: true,
        pageUrl: invoiceData.pageUrl,
        invoiceId: invoiceData.invoiceId,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in create-monobank-payment function:", error);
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
