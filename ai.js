/* Free AI connection and storage.
   Your Gemini key is typed into the page and stays in this browser.
   NEVER write the key in this file: anything in a public repo can be read by everyone. */
'use strict';
const SW = (() => {
  // Tried in order. If Google retires a name, change it here: aistudio.google.com/docs/models
  const MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'];
  const API = 'https://generativelanguage.googleapis.com/v1beta/models/';
  const K = 'sw-ad-key', D = 'sw-ad-docs';
  const read = (s, k) => { try { return s.getItem(k) || ''; } catch { return ''; } };
  const getKey = () => read(sessionStorage, K) || read(localStorage, K);
  const setKey = (v, keep) => { try { sessionStorage.removeItem(K); localStorage.removeItem(K); if (v) (keep ? localStorage : sessionStorage).setItem(K, v); } catch {} };
  const fail = (code, text) => ({ code, text });
  const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });

  async function ask(input, o = {}, json = false) {
    const key = o.key || getKey();
    if (!key) throw fail('no_key');
    const parts = [];
    for (const m of o.media || []) parts.push({ inline_data: { mime_type: m.type === 'video/quicktime' ? 'video/mov' : m.type, data: await b64(m) } });
    parts.push({ text: input });
    const body = JSON.stringify({ contents: [{ role: 'user', parts }], ...(json ? { generationConfig: { responseMimeType: 'application/json' } } : {}) });
    let last = fail('upstream_error');
    for (const model of MODELS) {
      let r;
      try { r = await fetch(`${API}${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body, signal: o.signal }); }
      catch (e) { if (o.signal?.aborted) throw fail('cancelled'); throw fail('offline'); }
      if (!r.ok) {
        const t = await r.text().catch(() => '');
        if (r.status === 401 || r.status === 403 || /API_KEY|API key/i.test(t)) throw fail('bad_key');
        if (r.status === 413) throw fail('image_rejected');
        if (r.status === 400) throw fail('bad_request');
        last = fail(r.status === 429 ? 'rate_limited' : 'upstream_error');
        continue; // busy, over quota or retired: try the next free model
      }
      const d = await r.json().catch(() => { throw fail(o.signal?.aborted ? 'cancelled' : 'upstream_error'); });
      const c = d.candidates?.[0], text = (c?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
      if (d.promptFeedback?.blockReason || /SAFETY|PROHIBITED|BLOCKLIST/.test(c?.finishReason || '')) throw fail('refused');
      if (!text) { last = fail('upstream_error'); continue; }
      return text;
    }
    throw last;
  }
  const sample = async (input, o) => { const text = await ask(input, o); o?.onText?.({ text }); return { text }; };
  sample.json = async (input, o) => {
    const t = await ask(input, o, true), a = t.search(/[{[]/), z = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
    try { return JSON.parse(t.slice(a, z + 1)); } catch { throw fail('invalid_json', t); }
  };
  sample.limits = async () => ({ images: { maxCount: 8 }, video: true });

  /* plans and brands, kept in this browser */
  let cb = () => {};
  const all = () => { try { return JSON.parse(localStorage.getItem(D)) || {}; } catch { return {}; } };
  const emit = () => cb({ docs: Object.entries(all()).map(([id, d]) => ({ id, data: () => d })) });
  const put = d => { localStorage.setItem(D, JSON.stringify(d)); emit(); };
  const col = {
    doc: id => ({ set: async v => { const d = all(); d[id] = v; put(d); }, delete: async () => { const d = all(); delete d[id]; put(d); } }),
    onSnapshot: f => { cb = f; emit(); }
  };
  addEventListener('storage', e => { if (e.key === D) emit(); });
  const merge = docs => { const d = all(); let n = 0; for (const [id, v] of Object.entries(docs || {})) if (/^[\w-]{1,60}$/.test(id) && ((v?.kind === 'plan' && v.a?.goal && v.b) || (v?.kind === 'brand' && typeof v.brand === 'string'))) { d[id] = { ...v, id }; n++; } put(d); return n; };
  const saveFile = (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  return { sample, col, getKey, setKey, all, merge, saveFile, test: key => ask('Reply with the word ready.', { key }) };
})();
