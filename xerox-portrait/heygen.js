// HeyGen: anima il ritratto e lo fa parlare (labiale sincronizzato) in un'unica pipeline.
// 1) POST /v3/avatars        avatar "photo" dal link del ritratto
// 2) GET  /v3/avatars/looks  attesa elaborazione
// 3) POST /v3/videos         video con il nostro audio (audio_url) oppure frase + voce HeyGen
// 4) GET  /v3/videos/{id}    attesa e link del video
const BASE = 'https://api.heygen.com';
const KEY = () => process.env.HEYGEN_API_KEY;
const wait = ms => new Promise(r => setTimeout(r, ms));
const unwrap = j => (j && typeof j === 'object' && j.data && typeof j.data === 'object' ? j.data : j);

async function call(method, path, body) {
  const r = await fetch(BASE + path, {
    method,
    headers: { 'X-Api-Key': KEY(), accept: 'application/json', ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await r.text();
  let j; try { j = JSON.parse(text); } catch { j = null; }
  if (!r.ok || j?.error) throw new Error(`HeyGen ${method} ${path}: ${r.status} ${text.slice(0, 500)}`);
  return unwrap(j);
}

export function heygenEnabled() { return !!KEY(); }
export async function getVideoRaw(videoId) { return call('GET', `/v3/videos/${encodeURIComponent(videoId)}`); }

export async function heygenVideo({ imageUrl, name, audioUrl, script, voiceId, motionPrompt, expressiveness = 'medium', mode = 'image', log = () => {} }) {
  // Modalita' "image" (Talking photo): il ritratto va direttamente nel video, senza creare un avatar (nessun costo di creazione)
  if (mode === 'image') {
    const body = { type: 'image', image: { type: 'url', url: imageUrl }, aspect_ratio: 'auto', resolution: '720p', expressiveness, title: 'Xerox portrait' };
    if (motionPrompt) body.motion_prompt = motionPrompt;
    if (audioUrl) body.audio_url = audioUrl; else { body.script = script; body.voice_id = voiceId; }
    const v = await call('POST', '/v3/videos', body);
    const videoId = v?.video_id || v?.id;
    if (!videoId) throw new Error('HeyGen: video_id non trovato ' + JSON.stringify(v).slice(0, 400));
    log(`video avviato (talking photo) ${videoId}`);
    return waitVideo(videoId, null, log);
  }

  // 1. avatar dalla foto
  const a = await call('POST', '/v3/avatars', { type: 'photo', name: name || 'Xerox guest', file: { type: 'url', url: imageUrl } });
  const lookId = a?.avatar_item?.id || a?.avatar_item?.look_id || a?.look_id || a?.id;
  if (!lookId) throw new Error('HeyGen: id avatar non trovato nella risposta ' + JSON.stringify(a).slice(0, 400));
  log(`avatar creato ${lookId}`);

  // 2. attesa elaborazione (max 5 minuti)
  for (let t0 = Date.now(), last = ''; ; ) {
    const l = await call('GET', `/v3/avatars/looks/${encodeURIComponent(lookId)}`);
    const st = String(l?.status || l?.look?.status || '').toLowerCase();
    if (st !== last) { log(`stato avatar: ${st || '(vuoto) ' + JSON.stringify(l).slice(0, 300)}`); last = st; }
    if (st === 'completed') break;
    if (st === 'failed') throw new Error(`HeyGen avatar fallito: ${l?.error?.code || ''} ${l?.error?.message || ''}`);
    if (Date.now() - t0 > 5 * 60 * 1000) throw new Error('HeyGen: elaborazione avatar troppo lunga');
    await wait(3000);
  }
  log('avatar pronto');

  // 3. video
  const body = { type: 'avatar', avatar_id: lookId, aspect_ratio: 'auto', resolution: '720p', expressiveness, title: `Xerox ${name || ''}`.trim() };
  if (motionPrompt) body.motion_prompt = motionPrompt;
  if (audioUrl) body.audio_url = audioUrl;
  else { body.script = script; body.voice_id = voiceId; }
  const v = await call('POST', '/v3/videos', body);
  const videoId = v?.video_id || v?.id;
  if (!videoId) throw new Error('HeyGen: video_id non trovato ' + JSON.stringify(v).slice(0, 400));
  log(`video avviato ${videoId}`);

  return waitVideo(videoId, lookId, log);
}

// Elenco delle voci pubbliche HeyGen (l'API non filtra per lingua: si scorre tutto e si filtra qui)
export async function listVoices(filter = /^fr|french|fran/i) {
  const out = []; let token = null, pages = 0, total = 0;
  do {
    const q = new URLSearchParams({ type: 'public', limit: '100' }); if (token) q.set('token', token);
    const r = await fetch(`${BASE}/v3/models/audio/voices?${q}`, { headers: { 'X-Api-Key': KEY(), accept: 'application/json' } });
    const text = await r.text();
    if (!r.ok) throw new Error(`HeyGen voci: ${r.status} ${text.slice(0, 300)}`);
    const j = JSON.parse(text);
    const list = Array.isArray(j.data) ? j.data : (j.data?.voices || j.voices || []);
    total += list.length;
    for (const v of list) if (filter.test(String(v.language || '')) || filter.test(String(v.name || ''))) out.push(v);
    token = j.has_more || j.data?.has_more ? (j.next_token || j.data?.next_token) : null;
    pages++;
  } while (token && pages < 60);
  return { voices: out, scanned: total };
}

// attesa del video finito (max 12 minuti)
async function waitVideo(videoId, lookId, log) {
  for (let t0 = Date.now(), last = ''; ; ) {
    const s = await call('GET', `/v3/videos/${encodeURIComponent(videoId)}`);
    const st = String(s?.status || s?.video?.status || '').toLowerCase();
    const url = s?.video_url || s?.url || s?.video?.video_url || s?.download_url || null;
    const elapsed = Math.round((Date.now() - t0) / 1000);
    if (st !== last) { log(`stato video: ${st || '(vuoto)'} dopo ${elapsed}s`); last = st; }
    if (st === 'completed' && url) { log(`video pronto dopo ${elapsed}s`); return { url, videoId, lookId }; }
    if (st === 'completed' && !url && elapsed % 40 < 4) log('completato ma senza link: ' + JSON.stringify(s).slice(0, 400));
    if (st === 'failed') throw new Error(`HeyGen video fallito: ${s?.failure_code || ''} ${s?.failure_message || ''}`);
    if (Date.now() - t0 > 12 * 60 * 1000) throw new Error('HeyGen: generazione video troppo lunga');
    await wait(4000);
  }
}
