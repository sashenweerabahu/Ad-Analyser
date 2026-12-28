/* SW Ad analyser: connections and storage, by Sashen Weerabahu.
   Keys are typed into the page and stay in this browser.
   NEVER write a key or token in this file: a public repo can be read by everyone. */
'use strict';
const SW = (() => {
  // Free Gemini models. If Google retires a name, change it here.
  const FAST = 'gemini-3.6-flash', BEST = 'gemini-3.8-flash', LITE = 'gemini-3.5-flash-lite';
  const API = 'https://generativelanguage.googleapis.com/v1beta/models/', GRAPH = 'https://graph.facebook.com/v26.0/';
  const K = 'sw-ad-key', D = 'sw-ad-docs', T = 'sw-meta-token';
  const read = (s, k) => { try { return s.getItem(k) || ''; } catch { return ''; } };
  const getKey = () => read(sessionStorage, K) || read(localStorage, K);
  const setKey = (v, keep) => { try { sessionStorage.removeItem(K); localStorage.removeItem(K); if (v) (keep ? localStorage : sessionStorage).setItem(K, v); } catch {} };
  const fail = (code, text) => ({ code, text });
  const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
  const rest = {}; // model -> time it may be used again

  async function once(model, key, parts, o, json, think) {
    const ctl = new AbortController(), stop = () => ctl.abort(), timer = setTimeout(stop, o.timeout || 60000);
    o.signal?.addEventListener('abort', stop);
    try {
      const g = { ...(json ? { responseMimeType: 'application/json' } : {}), ...(think ? { thinkingConfig: { thinkingLevel: 'low' } } : {}) };
      const r = await fetch(`${API}${model}:generateContent`, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: g }) });
      const t = await r.text();
      if (r.ok) return JSON.parse(t);
      if (r.status === 401 || r.status === 403 || /API_KEY|API key/i.test(t)) throw fail('bad_key');
      if (r.status === 413) throw fail('image_rejected');
      if (r.status === 400) throw fail('bad_request', t);
      throw fail(r.status === 429 ? 'rate_limited' : 'busy');
    } catch (e) {
      if (e.code && typeof e.code === 'string') throw e;
      if (o.signal?.aborted) throw fail('cancelled');
      throw fail(ctl.signal.aborted ? 'busy' : e instanceof SyntaxError ? 'busy' : 'offline');
    } finally { clearTimeout(timer); o.signal?.removeEventListener('abort', stop); }
  }
  async function ask(input, o = {}, json = false) {
    const key = o.key || getKey();
    if (!key) throw fail('no_key');
    if (o.signal?.aborted) throw fail('cancelled');
    const parts = [];
    for (const m of o.media || []) parts.push({ inline_data: { mime_type: m.type === 'video/quicktime' ? 'video/mov' : m.type, data: await b64(m) } });
    parts.push({ text: input });
    const all = o.best ? [BEST, FAST, LITE] : [FAST, BEST, LITE], ready = all.filter(m => !(rest[m] > Date.now()));
    let last = fail('busy');
    for (const model of ready.length ? ready : all) {
      let d;
      try {
        try { d = await once(model, key, parts, o, json, true); }
        catch (e) { if (e.code !== 'bad_request') throw e; d = await once(model, key, parts, o, json, false); }
      } catch (e) {
        if (!['rate_limited', 'busy'].includes(e.code)) throw e;
        rest[model] = Date.now() + 60000; last = e; continue; // slow, over quota or retired: next model
      }
      const c = d.candidates?.[0], text = (c?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
      if (d.promptFeedback?.blockReason || /SAFETY|PROHIBITED|BLOCKLIST/.test(c?.finishReason || '')) throw fail('refused');
      if (!text) { last = fail('busy'); continue; }
      if (!json) return text;
      const a = text.search(/[{[]/), z = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'));
      try { return JSON.parse(text.slice(a, z + 1)); } catch { last = fail('invalid_json'); }
    }
    throw last;
  }
  const sample = async (input, o) => { const text = await ask(input, o); o?.onText?.({ text }); return { text }; };
  sample.json = (input, o) => ask(input, o, true);

  /* Meta, optional and read-only. The token is sent in the request body, never in a web address. */
  const meta = {
    token: () => read(sessionStorage, T),
    set: v => { try { v ? sessionStorage.setItem(T, v) : sessionStorage.removeItem(T); } catch {} },
    async get(path, params = {}) {
      const body = new URLSearchParams({ method: 'get', access_token: meta.token(), ...params });
      let r, d;
      try { r = await fetch(GRAPH + path, { method: 'POST', body }); d = await r.json(); } catch { throw fail('meta_offline'); }
      if (d.error) throw fail(d.error.code === 190 ? 'meta_token' : [10, 200, 294].includes(d.error.code) ? 'meta_permission' : 'meta_error', d.error.message);
      return d;
    }
  };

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
  const merge = docs => { const d = all(); let n = 0; for (const [id, v] of Object.entries(docs || {})) if (/^[\w-]{1,60}$/.test(id) && ((v?.kind === 'plan' && v.a?.goal && v.b) || (v?.kind === 'brand' && typeof v.brand === 'string') || (v?.kind === 'act' && typeof v.text === 'string') || (v?.kind === 'run' && typeof v.tool === 'string') || v?.kind === 'acct' || (v?.kind === 'cat' && Array.isArray(v.items)))) { d[id] = { ...v, id }; n++; } put(d); return n; };
  const saveFile = (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  return { sample, col, meta, getKey, setKey, all, merge, saveFile, test: key => ask('Reply with the word ready.', { key, timeout: 30000 }) };
})();
