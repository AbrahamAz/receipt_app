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
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { from, to, format = 'csv' } = await req.json();

    const { data: receipts } = await supabaseClient
      .from('receipts')
      .select('*')
      .gte('purchased_at', from)
      .lte('purchased_at', to)
      .order('purchased_at', { ascending: false });

    if (format === 'csv') {
      const rows = [
        'Date,Merchant,Category,Total,Currency,Payment Method,Delivery Method',
        ...(receipts ?? []).map((r: any) =>
          `${r.purchased_at},${r.merchant_name},${r.category},${r.total},${r.currency},${r.payment_method ?? ''},${r.delivery_method ?? ''}`
        ),
      ];
      const csv = rows.join('\n');

      const supabaseAdmin = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      );

      const fileName = `reports/${user.id}/report-${Date.now()}.csv`;
      const { error: uploadError } = await supabaseAdmin.storage
        .from('reports')
        .upload(fileName, new Blob([csv], { type: 'text/csv' }));

      if (uploadError) throw uploadError;

      const { data: signedUrl } = await supabaseAdmin.storage
        .from('reports')
        .createSignedUrl(fileName, 3600);

      return new Response(JSON.stringify({ url: signedUrl?.signedUrl }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'PDF format not yet supported' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
