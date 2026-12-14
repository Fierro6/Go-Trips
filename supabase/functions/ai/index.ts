// Go-Trips · IA incluida con la cuenta.
// La app manda el pedido acá; esta función lo pasa a Gemini con la clave guardada en Supabase (secreto GEMINI_API_KEY).
// Así nadie tiene que cargar una clave propia y la clave nunca llega a los teléfonos.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const MODELS = ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.5-flash-lite'];
const LIMIT = Number(Deno.env.get('AI_DAILY_LIMIT') || '80');
const out = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, 'content-type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return out({ code: 'bad_request' }, 405);

  const KEY = Deno.env.get('GEMINI_API_KEY');
  if (!KEY) return out({ code: 'no_ai' }, 503);

  // 1) ¿Quién pide? Solo usuarios con cuenta.
  const SUPA = Deno.env.get('SUPABASE_URL')!;
  const auth = req.headers.get('authorization') || '';
  const apikey = req.headers.get('apikey') || Deno.env.get('SUPABASE_ANON_KEY') || '';
  if (!auth.startsWith('Bearer ')) return out({ code: 'session_expired' }, 401);
  const who = await fetch(SUPA + '/auth/v1/user', { headers: { authorization: auth, apikey } });
  if (!who.ok) return out({ code: 'session_expired' }, 401);
  let uid = '';
  try { uid = String((await who.json()).id || ''); } catch { /* sin id: no se devuelve cupo */ }

  // 2) Límite diario por persona (cuenta en la tabla ai_usage).
  const bump = await fetch(SUPA + '/rest/v1/rpc/ai_bump', {
    method: 'POST',
    headers: { authorization: auth, apikey, 'content-type': 'application/json' },
    body: JSON.stringify({ lim: LIMIT }),
  });
  if (bump.ok) {
    const n = await bump.json();
    if (typeof n === 'number' && n > LIMIT) return out({ code: 'quota', limit: LIMIT }, 429);
  }

  // 3) Armar el pedido para Gemini.
  let body: { text?: string; images?: { mime: string; data: string }[]; json?: boolean; quick?: boolean };
  try { body = await req.json(); } catch { return out({ code: 'bad_request' }, 400); }
  const text = String(body.text || '');
  if (!text) return out({ code: 'bad_request' }, 400);
  if (text.length > 300000) return out({ code: 'prompt_too_large' }, 413);
  const parts: unknown[] = [];
  for (const im of (body.images || []).slice(0, 5)) {
    const mt = /^image\/(jpeg|png|webp)$/.test(im.mime) ? im.mime : 'image/jpeg';
    parts.push({ inline_data: { mime_type: mt, data: String(im.data || '') } });
  }
  parts.push({ text });

  // Si un modelo está saturado (503), falla (500), llegó a su límite por minuto (429) o no existe,
  // se reintenta una vez y después se prueba el siguiente.
  let res: Response | null = null;
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  outer: for (const m of MODELS) {
    const g: Record<string, unknown> = { maxOutputTokens: 16000 };
    if (body.json) g.responseMimeType = 'application/json';
    if (m === 'gemini-2.5-flash') g.thinkingConfig = { thinkingBudget: body.quick ? 0 : 1024 };
    for (let n = 0; n < 2; n++) {
      try {
        res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY },
          body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: g }),
        });
      } catch { res = null; }
      if (res && (res.ok || res.status === 401 || res.status === 403)) break outer;
      if (res && (res.status === 404 || res.status === 400)) break; // este modelo no sirve: el siguiente
      if (n === 0) await sleep(1200);
    }
  }
  // Si Gemini no respondió bien, devolver la consulta al cupo diario (la app reintenta sola y no debe gastar el límite)
  // Solo el servidor puede devolver cupo (clave de servicio que Supabase pone en la función; nunca llega al teléfono).
  const SRV = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const giveBack = () => !SRV || !uid ? Promise.resolve(null) : fetch(SUPA + '/rest/v1/rpc/ai_unbump', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + SRV, apikey: SRV, 'content-type': 'application/json' },
    body: JSON.stringify({ uid }),
  }).catch(() => null);
  if (!res || !res.ok) await giveBack();
  if (!res) return out({ code: 'upstream_error' }, 502);
  if (res.status === 429) return out({ code: 'rate_limited' }, 429);
  if (res.status === 401 || res.status === 403) return out({ code: 'no_ai' }, 503);
  if (!res.ok) return out({ code: 'upstream_error' }, 502);
  const j = await res.json();
  const c = (j.candidates || [])[0];
  if (!c) { await giveBack(); return out({ code: 'refused' }, 422); }
  const t = ((c.content && c.content.parts) || []).map((p: { text?: string }) => p.text || '').join('');
  if (!t.trim()) { await giveBack(); return out({ code: 'empty_completion' }, 502); }
  return out({ text: t, truncated: c.finishReason === 'MAX_TOKENS' });
});
