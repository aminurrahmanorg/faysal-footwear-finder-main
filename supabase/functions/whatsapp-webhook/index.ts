import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
};

const MEDIA_BUCKET = 'product-images';

const extensionFromMime = (mime: string | null) => {
  if (!mime) return 'bin';
  if (mime.includes('jpeg') || mime.includes('jpg')) return 'jpg';
  if (mime.includes('png')) return 'png';
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('gif')) return 'gif';
  if (mime.includes('mp4')) return 'mp4';
  if (mime.includes('mpeg')) return 'mp3';
  if (mime.includes('ogg')) return 'ogg';
  if (mime.includes('pdf')) return 'pdf';
  return mime.split('/')[1]?.split(';')[0] || 'bin';
};

const fetchAndStoreMedia = async (admin: any, accessToken: string, mediaId?: string, waId?: string) => {
  if (!mediaId || !accessToken) return null;

  try {
    const metaInfoRes = await fetch(`https://graph.facebook.com/v21.0/${mediaId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const metaInfo = await metaInfoRes.json();
    if (!metaInfoRes.ok || !metaInfo?.url) {
      console.error('media info fetch failed', metaInfo);
      return null;
    }

    const mediaRes = await fetch(metaInfo.url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!mediaRes.ok) {
      console.error('media download failed', mediaRes.status, await mediaRes.text());
      return null;
    }

    const contentType = mediaRes.headers.get('content-type') || metaInfo.mime_type || 'application/octet-stream';
    const ext = extensionFromMime(contentType);
    const safeId = String(waId || mediaId).replace(/[^a-zA-Z0-9_-]/g, '');
    const path = `whatsapp/${new Date().toISOString().slice(0, 10)}/${safeId}.${ext}`;
    const fileBody = await mediaRes.arrayBuffer();

    const { error: uploadError } = await admin.storage
      .from(MEDIA_BUCKET)
      .upload(path, fileBody, { contentType, upsert: true, cacheControl: '31536000' });
    if (uploadError) {
      console.error('media storage upload failed', uploadError);
      return null;
    }

    const { data } = admin.storage.from(MEDIA_BUCKET).getPublicUrl(path);
    return data?.publicUrl || null;
  } catch (e) {
    console.error('media fetch/store error', e);
    return null;
  }
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const admin = createClient(supabaseUrl, serviceKey);

  // GET = Meta verification handshake
  if (req.method === 'GET') {
    const url = new URL(req.url);
    const mode = url.searchParams.get('hub.mode');
    const token = url.searchParams.get('hub.verify_token');
    const challenge = url.searchParams.get('hub.challenge');

    const { data: settings } = await admin
      .from('site_settings').select('wa_verify_token').limit(1).single();

    if (mode === 'subscribe' && token && settings?.wa_verify_token && token === settings.wa_verify_token) {
      return new Response(challenge || '', { status: 200 });
    }
    return new Response('Forbidden', { status: 403 });
  }

  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  try {
    const rawText = await req.text();
    console.log('webhook raw body length:', rawText.length, 'preview:', rawText.slice(0, 500));
    const { data: settings } = await admin
      .from('site_settings')
      .select('wa_access_token')
      .limit(1)
      .single();
    let body: any = {};
    try {
      body = JSON.parse(rawText);
    } catch (parseErr) {
      // Meta sometimes (rarely) sends two concatenated JSON objects; try to recover by taking the first one
      const firstBraceEnd = (() => {
        let depth = 0;
        let inStr = false;
        let esc = false;
        for (let i = 0; i < rawText.length; i++) {
          const ch = rawText[i];
          if (esc) { esc = false; continue; }
          if (ch === '\\') { esc = true; continue; }
          if (ch === '"') { inStr = !inStr; continue; }
          if (inStr) continue;
          if (ch === '{') depth++;
          else if (ch === '}') { depth--; if (depth === 0) return i + 1; }
        }
        return -1;
      })();
      if (firstBraceEnd > 0) {
        body = JSON.parse(rawText.slice(0, firstBraceEnd));
        console.log('recovered first JSON object from concatenated payload');
      } else {
        throw parseErr;
      }
    }
    const entries = body?.entry || [];

    for (const entry of entries) {
      const changes = entry?.changes || [];
      for (const change of changes) {
        const value = change?.value || {};
        const contacts = value?.contacts || [];
        const contactByWaId: Record<string, string> = {};
        for (const c of contacts) {
          if (c?.wa_id) contactByWaId[c.wa_id] = c?.profile?.name || '';
        }

        // Incoming messages
        const messages = value?.messages || [];
        for (const m of messages) {
          const from = String(m.from || '');
          const waId = m.id as string;
          let bodyText = '';
          let mediaUrl: string | null = null;
          let mediaType: string | null = null;

          if (m.type === 'text') bodyText = m.text?.body || '';
          else if (m.type === 'image') { mediaType = 'image'; bodyText = m.image?.caption || '[image]'; mediaUrl = await fetchAndStoreMedia(admin, settings?.wa_access_token, m.image?.id, waId); }
          else if (m.type === 'video') { mediaType = 'video'; bodyText = m.video?.caption || '[video]'; mediaUrl = await fetchAndStoreMedia(admin, settings?.wa_access_token, m.video?.id, waId); }
          else if (m.type === 'audio') { mediaType = 'audio'; bodyText = '[audio]'; mediaUrl = await fetchAndStoreMedia(admin, settings?.wa_access_token, m.audio?.id, waId); }
          else if (m.type === 'document') { mediaType = 'document'; bodyText = m.document?.filename || '[document]'; mediaUrl = await fetchAndStoreMedia(admin, settings?.wa_access_token, m.document?.id, waId); }
          else if (m.type === 'button') bodyText = m.button?.text || '';
          else if (m.type === 'interactive') {
            bodyText = m.interactive?.button_reply?.title || m.interactive?.list_reply?.title || '[interactive]';
          } else {
            bodyText = `[${m.type}]`;
          }

          await admin.from('whatsapp_messages').upsert({
            wa_message_id: waId,
            customer_phone: from,
            customer_name: contactByWaId[from] || null,
            direction: 'inbound',
            body: bodyText,
            media_url: mediaUrl,
            media_type: mediaType,
            status: 'delivered',
          }, { onConflict: 'wa_message_id' });
        }

        // Status updates for outbound messages
        const statuses = value?.statuses || [];
        for (const s of statuses) {
          const waId = s.id as string;
          const status = s.status as string; // sent | delivered | read | failed
          const errorMsg = s.errors?.[0] ? JSON.stringify(s.errors[0]) : null;
          await admin
            .from('whatsapp_messages')
            .update({ status, error: errorMsg })
            .eq('wa_message_id', waId);
        }
      }
    }

    return new Response('EVENT_RECEIVED', { status: 200 });
  } catch (e) {
    console.error('webhook error', e);
    return new Response('ERROR', { status: 200 }); // 200 so Meta doesn't disable webhook
  }
});
