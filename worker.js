export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-API-Key',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: cors });
    }
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405, headers: cors });
    }

    try {
      const userKey = request.headers.get('X-API-Key') || '';
      const userKeys = userKey
        ? userKey.split(',').map(k => k.trim()).filter(Boolean)
        : [];

      if (url.pathname === '/ocr') {
        return await handleOcr(request, env, userKeys, cors);
      }
      if (url.pathname === '/chat') {
        return await handleChat(request, env, userKeys, cors);
      }
      return new Response('Not Found', { status: 404, headers: cors });
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }
  },
};

async function handleOcr(request, env, userKeys, cors) {
  const incoming = await request.formData();
  const base64 = incoming.get('base64Image');
  const filetype = incoming.get('filetype') || 'jpg';

  const workerKeys = (env.OCR_API_KEYS || '')
    .split(',')
    .map(k => k.trim())
    .filter(Boolean);
  const envKey = env.OCR_API_KEY ? [env.OCR_API_KEY] : [];

  const allKeys = [...userKeys, ...workerKeys, ...envKey];

  if (!allKeys.length) {
    return new Response(
      JSON.stringify({ error: 'No OCR key available. Isi API key di Pengaturan.' }),
      { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } }
    );
  }

  let lastError = 'OCR gagal';
  for (let i = 0; i < allKeys.length; i++) {
    const key = allKeys[i];
    try {
      const form = new FormData();
      form.append('apikey', key);
      form.append('language', 'eng');
      form.append('isOverlayRequired', 'false');
      form.append('detectOrientation', 'true');
      form.append('scale', 'true');
      form.append('OCREngine', '2');
      form.append('base64Image', base64);
      form.append('filetype', filetype);

      const resp = await fetch('https://api.ocr.space/parse/image', {
        method: 'POST',
        body: form,
      });

      if (resp.status === 401 || resp.status === 403 || resp.status === 429) {
        lastError = 'Key ' + (i + 1) + ' ditolak (HTTP ' + resp.status + ')';
        continue;
      }

      const data = await resp.text();
      return new Response(data, {
        status: resp.status,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    } catch (e) {
      lastError = e.message;
      continue;
    }
  }

  return new Response(
    JSON.stringify({ error: 'Semua OCR key gagal: ' + lastError }),
    { status: 502, headers: { ...cors, 'Content-Type': 'application/json' } }
  );
}

async function handleChat(request, env, userKeys, cors) {
  const body = await request.json();
  const messages = body.messages || [];

  const workerKeys = (env.OPENAI_API_KEYS || '')
    .split(',')
    .map(k => k.trim())
    .filter(Boolean);
  const envKey = env.OPENAI_API_KEY ? [env.OPENAI_API_KEY] : [];

  const allKeys = [...userKeys, ...workerKeys, ...envKey];

  if (!allKeys.length) {
    return new Response(
      JSON.stringify({ error: 'No OpenAI key available. Isi API key di Pengaturan.' }),
      { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } }
    );
  }

  let lastError = 'AI gagal';
  for (let i = 0; i < allKeys.length; i++) {
    const key = allKeys[i];
    try {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + key,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: messages,
          temperature: 0.4,
          max_tokens: 600,
        }),
      });

      if (resp.status === 401 || resp.status === 403 || resp.status === 429) {
        lastError = 'Key ' + (i + 1) + ' ditolak (HTTP ' + resp.status + ')';
        continue;
      }

      const data = await resp.text();
      return new Response(data, {
        status: resp.status,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    } catch (e) {
      lastError = e.message;
      continue;
    }
  }

  return new Response(
    JSON.stringify({ error: 'Semua OpenAI key gagal: ' + lastError }),
    { status: 502, headers: { ...cors, 'Content-Type': 'application/json' } }
  );
}
