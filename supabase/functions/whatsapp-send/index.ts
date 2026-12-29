import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const normalizePhone = (value: string) => {
  let digits = String(value || '').replace(/[^\d]/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = digits.replace(/^0+/, '');
  if (digits.length === 9) digits = `966${digits}`;
  return digits;
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.replace('Bearer ', '');
    const { data: claims, error: claimsError } = await userClient.auth.getClaims(token);
    if (claimsError || !claims?.claims) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const userId = claims.claims.sub as string;

    const admin = createClient(supabaseUrl, serviceKey);

    // Verify admin or staff with whatsapp_chat permission
    const { data: roleRow } = await admin
      .from('user_roles').select('role').eq('user_id', userId).eq('role', 'admin').maybeSingle();
    let allowed = !!roleRow;
    if (!allowed) {
      const { data: perm } = await admin
        .from('staff_permissions').select('permissions').eq('user_id', userId).maybeSingle();
      if (perm?.permissions?.includes('whatsapp_chat')) allowed = true;
    }
    if (!allowed) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const { to, message, template_name, template_params, order_id, customer_name, mode } = body as {
      to: string; message?: string; template_name?: string; template_params?: string[];
      order_id?: string; customer_name?: string; mode?: 'text' | 'template' | 'test';
    };

    if (!to && mode !== 'test') {
      return new Response(JSON.stringify({ error: 'Missing recipient' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: settings } = await admin
      .from('site_settings')
      .select('wa_enabled, wa_phone_number_id, wa_business_account_id, wa_access_token, wa_default_template')
      .limit(1).single();

    if (!settings?.wa_enabled) {
      return new Response(JSON.stringify({ error: 'WhatsApp API is disabled in settings' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!settings.wa_phone_number_id || !settings.wa_access_token) {
      return new Response(JSON.stringify({ error: 'Missing Phone Number ID or Access Token' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Test mode: just hit Meta phone endpoint to validate credentials
    if (mode === 'test') {
      const r = await fetch(
        `https://graph.facebook.com/v21.0/${settings.wa_phone_number_id}?access_token=${settings.wa_access_token}`,
      );
      const j = await r.json();
      let subscriptionRefresh: any = null;
      let subscriptions: any = null;
      let templates: any = null;
      if (settings.wa_business_account_id) {
        const refresh = await fetch(
          `https://graph.facebook.com/v21.0/${settings.wa_business_account_id}/subscribed_apps`,
          {
            method: 'POST',
            headers: { Authorization: `Bearer ${settings.wa_access_token}` },
          },
        );
        subscriptionRefresh = await refresh.json();
        const sr = await fetch(
          `https://graph.facebook.com/v21.0/${settings.wa_business_account_id}/subscribed_apps?access_token=${settings.wa_access_token}`,
        );
        subscriptions = await sr.json();
        const tr = await fetch(
          `https://graph.facebook.com/v21.0/${settings.wa_business_account_id}/message_templates?fields=name,status,language,category&limit=50&access_token=${settings.wa_access_token}`,
        );
        templates = await tr.json();
      }
      if (!r.ok) {
        return new Response(JSON.stringify({ error: 'Meta validation failed', details: j }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ success: true, info: j, subscriptionRefresh, subscriptions, templates }), {
        status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const phone = normalizePhone(to);
    if (phone.length < 10) {
      return new Response(JSON.stringify({ error: 'Recipient phone must include country code, e.g. 966XXXXXXXX' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Decide template vs free-form. If template requested OR no inbound in last 24h and message provided, use template fallback.
    let useTemplate = mode === 'template' || !!template_name;
    if (!useTemplate && message) {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data: recentInbound } = await admin
        .from('whatsapp_messages')
        .select('id')
        .eq('customer_phone', phone)
        .eq('direction', 'inbound')
        .gte('created_at', since)
        .limit(1);
      if (!recentInbound || recentInbound.length === 0) {
        // outside 24h window — must use template if one is set
        if (settings.wa_default_template) {
          useTemplate = true;
        } else {
          return new Response(JSON.stringify({
            success: false,
            error: 'This customer has not messaged your WhatsApp in the last 24 hours. Ask them to message +1 555-904-1732 first, or create an approved Meta WhatsApp template and set it as Default Template in Settings.',
          }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }
      }
    }

    let payload: any;
    if (useTemplate) {
      const tplName = template_name || settings.wa_default_template;
      if (!tplName) {
        return new Response(JSON.stringify({
          error: 'Outside 24-hour window and no default template configured. Set a default template in Settings or wait for the customer to message you first.',
        }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      const params = template_params || (message ? [message] : []);
      payload = {
        messaging_product: 'whatsapp',
        to: phone,
        type: 'template',
        template: {
          name: tplName,
          language: { code: 'en' },
          components: params.length > 0 ? [{
            type: 'body',
            parameters: params.map(p => ({ type: 'text', text: String(p) })),
          }] : [],
        },
      };
    } else {
      if (!message) {
        return new Response(JSON.stringify({ error: 'Missing message body' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      payload = {
        messaging_product: 'whatsapp',
        to: phone,
        type: 'text',
        text: { body: message, preview_url: true },
      };
    }

    const metaRes = await fetch(
      `https://graph.facebook.com/v21.0/${settings.wa_phone_number_id}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${settings.wa_access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      },
    );
    const metaJson = await metaRes.json();

    if (!metaRes.ok) {
      // Log failure
      await admin.from('whatsapp_messages').insert({
        customer_phone: phone,
        customer_name: customer_name || null,
        direction: 'outbound',
        body: message || `[template:${template_name || settings.wa_default_template}]`,
        status: 'failed',
        error: JSON.stringify(metaJson?.error || metaJson),
        template_name: useTemplate ? (template_name || settings.wa_default_template) : null,
        linked_order_id: order_id || null,
        sent_by: userId,
      });
      const metaError = metaJson?.error?.error_data?.details || metaJson?.error?.message || 'Meta API error';
      return new Response(JSON.stringify({ success: false, error: metaError, details: metaJson }), {
        status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const waMessageId = metaJson?.messages?.[0]?.id || null;
    await admin.from('whatsapp_messages').insert({
      wa_message_id: waMessageId,
      customer_phone: phone,
      customer_name: customer_name || null,
      direction: 'outbound',
      body: message || `[template:${template_name || settings.wa_default_template}]`,
      status: 'sent',
      template_name: useTemplate ? (template_name || settings.wa_default_template) : null,
      linked_order_id: order_id || null,
      sent_by: userId,
    });

    return new Response(JSON.stringify({ success: true, wa_message_id: waMessageId }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('whatsapp-send error', e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
