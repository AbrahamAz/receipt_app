const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SYSTEM_PROMPT = `You are a receipt parser. Extract structured data from receipt text and return ONLY valid JSON with this exact schema:
{
  "merchant_name": string,
  "merchant_short": string,
  "address": string,
  "vat_number": string,
  "cashier_info": string,
  "purchased_at": ISO8601 datetime string,
  "currency": string (default "AED"),
  "line_items": [{"name": string, "qty": number, "unit": string, "price": number, "total": number}],
  "subtotal": number,
  "discount": number (negative for discounts),
  "tax": number,
  "total": number,
  "payment_method": string,
  "auth_code": string,
  "txn_id": string,
  "category": one of: "grocery"|"dining"|"transport"|"health"|"entertainment"|"shopping"|"utilities"|"other"
}
Return ONLY the JSON object, no markdown, no explanation.`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { rawText } = await req.json();

    const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: rawText },
        ],
        temperature: 0.1,
        response_format: { type: 'json_object' },
      }),
    });

    const openaiData = await openaiRes.json();
    const content = openaiData.choices?.[0]?.message?.content ?? '{}';
    const parsed = JSON.parse(content);

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
