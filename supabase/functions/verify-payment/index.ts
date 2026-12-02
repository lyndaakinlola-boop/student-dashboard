// Supabase Edge Function: verify-payment
// Deploy with: supabase functions deploy verify-payment
// Required Secrets (set via `supabase secrets set`):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PAYSTACK_SECRET_KEY, FLUTTERWAVE_SECRET_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { reference, gateway } = await req.json();
    if (!reference || !gateway) {
      return new Response(JSON.stringify({ error: 'reference and gateway are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { data: payment, error: payErr } = await adminClient
      .from('payments')
      .select('*')
      .eq('reference', reference)
      .single();

    if (payErr || !payment) {
      return new Response(JSON.stringify({ error: 'Payment reference not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let verified = false;
    let gatewayPayload: Record<string, unknown> = {};

    if (gateway === 'paystack') {
      const secret = Deno.env.get('PAYSTACK_SECRET_KEY');
      if (!secret) {
        return new Response(
          JSON.stringify({ error: 'PAYSTACK_SECRET_KEY is not configured on the server.' }),
          { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
        headers: { Authorization: `Bearer ${secret}` },
      });
      gatewayPayload = await res.json();
      const data = gatewayPayload?.data as Record<string, unknown> | undefined;
      verified = res.ok && data?.status === 'success' && Number(data?.amount) >= payment.amount_ngn * 100;
    } else if (gateway === 'flutterwave') {
      const secret = Deno.env.get('FLUTTERWAVE_SECRET_KEY');
      if (!secret) {
        return new Response(
          JSON.stringify({ error: 'FLUTTERWAVE_SECRET_KEY is not configured on the server.' }),
          { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const res = await fetch(
        `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`,
        { headers: { Authorization: `Bearer ${secret}` } }
      );
      gatewayPayload = await res.json();
      const data = gatewayPayload?.data as Record<string, unknown> | undefined;
      verified = res.ok && data?.status === 'successful' && Number(data?.amount) >= payment.amount_ngn;
    } else {
      return new Response(JSON.stringify({ error: 'Unsupported gateway for automated verification' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const newStatus = verified ? 'verified' : 'failed';
    await adminClient
      .from('payments')
      .update({
        status: newStatus,
        gateway_response: gatewayPayload,
        paid_at: verified ? new Date().toISOString() : null,
        verified_at: verified ? new Date().toISOString() : null,
      })
      .eq('id', payment.id);

    if (verified) {
      const receiptNumber = `RCP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto
        .randomUUID()
        .slice(0, 5)
        .toUpperCase()}`;
      await adminClient.from('payment_receipts').upsert(
        {
          payment_id: payment.id,
          student_id: payment.student_id,
          receipt_number: receiptNumber,
          amount_ngn: payment.amount_ngn,
        },
        { onConflict: 'payment_id' }
      );
    }

    return new Response(JSON.stringify({ verified, status: newStatus, reference }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
