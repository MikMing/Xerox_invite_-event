import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { addAmbience } from './audio.js';
import { heygenEnabled, heygenVideo, listVoices, getVideoRaw } from './heygen.js';
import { STYLES, DEFAULT_STYLE, BASE_PROMPT } from './styles.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API = 'https://cloud.leonardo.ai/api/rest/v1';
const API_V2 = 'https://cloud.leonardo.ai/api/rest/v2';
const KEY = process.env.LEONARDO_API_KEY;
const MODEL = process.env.LEONARDO_MODEL || 'nano-banana-2';
const REF_STRENGTH = process.env.REF_STRENGTH || 'HIGH'; // LOW, MID, HIGH
const PORT = process.env.PORT || 3000;

if (!KEY) { console.error('Manca LEONARDO_API_KEY'); process.exit(1); }

// ---------- Stili e prompt ----------
const styleOf = k => STYLES.find(s => s.key === k) || STYLES.find(s => s.key === DEFAULT_STYLE) || STYLES[0];
const genderOf = g => (g === 'm' ? 'm' : 'f');
function imagePrompt(styleKey, g) {
  return BASE_PROMPT.replace('[STYLE]', styleOf(styleKey)[genderOf(g)]);
}

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });
app.use(express.static(path.join(__dirname, 'public')));
const auth = { Authorization: `Bearer ${KEY}`, accept: 'application/json' };

// Elenco stili per il carosello (senza i prompt)
app.get('/api/styles', (req, res) => {
  res.json({ default: DEFAULT_STYLE, styles: STYLES.map(s => ({ key: s.key, img: `/img/styles/${s.key}.jpg`, fr: s.fr, en: s.en })) });
});

// ---------- Leonardo: ritratto ----------
async function uploadInitImage(buffer, mimetype) {
  const ext = mimetype === 'image/png' ? 'png' : mimetype === 'image/webp' ? 'webp' : 'jpg';
  const r = await fetch(`${API}/init-image`, {
    method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ extension: ext })
  });
  if (!r.ok) throw new Error(`init-image: ${r.status} ${await r.text()}`);
  const { uploadInitImage: u } = await r.json();
  const fields = typeof u.fields === 'string' ? JSON.parse(u.fields) : u.fields;
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  form.append('file', new Blob([buffer], { type: mimetype }), `photo.${ext}`);
  const up = await fetch(u.url, { method: 'POST', body: form });
  if (!up.ok && up.status !== 204) throw new Error(`upload S3: ${up.status} ${await up.text()}`);
  return u.id;
}

async function createGeneration(initImageId, prompt) {
  const r = await fetch(`${API_V2}/generations`, {
    method: 'POST',
    headers: { ...auth, 'content-type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      parameters: {
        prompt,
        width: 848, height: 1264, // 2:3 verticale
        quantity: 1,
        guidances: { image_reference: [{ image: { id: initImageId, type: 'UPLOADED' }, strength: REF_STRENGTH }] },
        prompt_enhance: 'OFF'
      },
      public: false
    })
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`generations: ${r.status} ${text}`);
  const j = JSON.parse(text);
  if (Array.isArray(j)) throw new Error(`generations: ${text}`);
  const id = j.generate?.generationId || j.sdGenerationJob?.generationId || j.generationId;
  if (!id) throw new Error(`generations: risposta inattesa ${text}`);
  return id;
}

async function waitForImage(generationId, timeoutMs = 120000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    await new Promise(res => setTimeout(res, 3000));
    const r = await fetch(`${API}/generations/${generationId}`, { headers: auth });
    if (!r.ok) throw new Error(`get generation: ${r.status} ${await r.text()}`);
    const g = (await r.json()).generations_by_pk;
    if (g?.status === 'COMPLETE' && g.generated_images?.length) return { url: g.generated_images[0].url, id: g.generated_images[0].id };
    if (g?.status === 'FAILED') throw new Error('generation failed');
  }
  throw new Error('generation timeout');
}

const photoUpload = (req, res, next) => upload.single('photo')(req, res, err => {
  if (err) { console.error(err); return res.status(400).json({ error: 'photo_too_large' }); }
  next();
});

const imageUrls = new Map(); // id immagine Leonardo -> URL del ritratto (serve a HeyGen)

app.post('/api/invito', photoUpload, async (req, res) => {
  const en = req.body?.lang === 'en';
  try {
    const { nome, cognome, email } = req.body;
    if (!nome || !cognome || !email || !req.file) {
      return res.status(400).json({ error: en ? 'Please fill in all fields and add a photo' : 'Veuillez remplir tous les champs et ajouter une photo' });
    }
    const genere = genderOf(req.body.genere);
    const style = styleOf(req.body.style).key;
    const t0 = Date.now();
    const initId = await uploadInitImage(req.file.buffer, req.file.mimetype);
    const genId = await createGeneration(initId, imagePrompt(style, genere));
    const { url: imageUrl, id: imageId } = await waitForImage(genId);
    imageUrls.set(imageId, imageUrl);
    setTimeout(() => imageUrls.delete(imageId), 6 * 60 * 60 * 1000);
    console.log(`[ritratto] stile=${style} genere=${genere} in ${Math.round((Date.now() - t0) / 1000)}s`);

    // immagine scaricata lato server: niente problemi CORS nel canvas
    const img = await fetch(imageUrl);
    const b64 = Buffer.from(await img.arrayBuffer()).toString('base64');

    // registro di test (sul server Render si azzera a ogni riavvio)
    const file = path.join(__dirname, 'iscrizioni.json');
    let list = [];
    try { list = JSON.parse(await fs.readFile(file, 'utf8')); } catch {}
    list.push({ nome, cognome, email, genere, style, generationId: genId, imageUrl, data: new Date().toISOString() });
    await fs.writeFile(file, JSON.stringify(list, null, 2)).catch(() => {});

    res.json({ image: `data:${img.headers.get('content-type') || 'image/jpeg'};base64,${b64}`, imageId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: en ? 'Generation failed, please try again' : 'La génération a échoué, veuillez réessayer' });
  }
});

// ---------- HeyGen: il ritratto parla ----------
const HEYGEN_MOTION = process.env.HEYGEN_MOTION ||
  'Warm, confident and elegant, like a host welcoming a guest to an exclusive evening event. The person starts with a gentle, friendly smile, ' +
  'looks straight into the camera, gives a small natural nod and speaks with gentle, natural head movements and subtle eyebrow expression. ' +
  'Relaxed, natural lip movements, not over-articulated, the mouth opens only as much as needed to speak. ' +
  'After the sentence the mouth closes softly and the person keeps smiling warmly until the very end, never returning to a neutral or serious expression. ' +
  'No laughing, no exaggerated gestures, no hand movements, shoulders relaxed and still.';
const HEYGEN_EXPRESSIVENESS = process.env.HEYGEN_EXPRESSIVENESS || 'high';
const HEYGEN_MODE = process.env.HEYGEN_MODE || 'image'; // image = talking photo
const HEYGEN_LINE = {
  fr: process.env.HEYGEN_LINE_FR || 'On se voit bientôt !',
  en: process.env.HEYGEN_LINE_EN || 'See you soon!'
};

const jobs = new Map(); // id -> { status: 'RUNNING'|'DONE'|'FAILED', file }
const JOB_DIR = path.join(os.tmpdir(), 'videos'); await fs.mkdir(JOB_DIR, { recursive: true });

function startHeygen({ imageUrl, genere, lang, nome, style }) {
  const id = 'hg_' + crypto.randomUUID();
  const job = { status: 'RUNNING', file: path.join(JOB_DIR, `${id}.mp4`) };
  jobs.set(id, job);
  // una o più voci per lingua/genere, separate da virgola: ne viene scelta una a caso
  const voiceList = String(process.env[`HEYGEN_VOICE_${lang.toUpperCase()}_${genere.toUpperCase()}`] || '')
    .split(',').map(v => v.trim()).filter(Boolean);
  const opts = {
    imageUrl, name: nome, motionPrompt: HEYGEN_MOTION, expressiveness: HEYGEN_EXPRESSIVENESS, mode: HEYGEN_MODE,
    script: HEYGEN_LINE[lang], voiceId: voiceList[Math.floor(Math.random() * voiceList.length)],
    log: m => console.log(`[heygen] ${id} ${m}`)
  };
  (async () => {
    const src = path.join(JOB_DIR, `${id}-src.mp4`);
    try {
      if (!opts.voiceId) throw new Error(`nessuna voce: impostare HEYGEN_VOICE_${lang.toUpperCase()}_${genere.toUpperCase()}`);
      console.log(`[heygen] ${id} avvio, stile=${style}, genere=${genere}, lingua=${lang}, voce=${opts.voiceId}`);
      const t0 = Date.now();
      let url;
      try { ({ url } = await heygenVideo(opts)); }
      catch (e) {
        // voce rifiutata: riprova una volta con un'altra voce dello stesso gruppo
        const alt = voiceList.find(v => v !== opts.voiceId);
        if (!alt || !/voice/i.test(e.message)) throw e;
        console.log(`[heygen] ${id} voce ${opts.voiceId} rifiutata, riprovo con ${alt}`);
        opts.voiceId = alt;
        ({ url } = await heygenVideo(opts));
      }
      const r = await fetch(url); if (!r.ok) throw new Error(`download ${r.status}`);
      await fs.writeFile(src, Buffer.from(await r.arrayBuffer()));
      const a = await addAmbience(src, job.file, style);
      job.status = 'DONE';
      console.log(`[heygen] ${id} completato in ${Math.round((Date.now() - t0) / 1000)}s (sottofondo: ${a.ambience || 'nessuno'})`);
    } catch (e) { console.error('[heygen]', id, e.message); job.status = 'FAILED'; }
    fs.unlink(src).catch(() => {});
    setTimeout(() => { fs.unlink(job.file).catch(() => {}); jobs.delete(id); }, 6 * 60 * 60 * 1000);
  })();
  return id;
}

app.post('/api/video', express.json(), (req, res) => {
  const { imageId, genere, lang, nome, style } = req.body || {};
  if (!heygenEnabled()) return res.status(400).json({ error: 'heygen_off' });
  if (!imageId || !imageUrls.has(imageId)) return res.status(400).json({ error: 'image_not_found' });
  const id = startHeygen({ imageUrl: imageUrls.get(imageId), genere: genderOf(genere), lang: lang === 'en' ? 'en' : 'fr', nome, style: styleOf(style).key });
  res.json({ generationId: id });
});

app.get('/api/video/:id', (req, res) => {
  const job = jobs.get(req.params.id);
  if (!job) return res.json({ status: 'FAILED' });
  res.json({ status: job.status === 'DONE' ? 'COMPLETE' : job.status === 'FAILED' ? 'FAILED' : 'PENDING' });
});

// il video passa dal nostro server (sendFile gestisce i Range richiesti da Safari)
app.get('/api/video-file/:id', (req, res) => {
  const job = jobs.get(req.params.id);
  if (job?.status !== 'DONE') return res.status(404).json({ error: 'video_not_ready' });
  if (req.query.download) res.setHeader('content-disposition', 'attachment; filename="xerox-portrait.mp4"');
  res.sendFile(job.file);
});

// Logo: public/img/logo.png (o .svg/.webp); se manca la pagina mostra la scritta
app.get('/assets/logo', async (req, res) => {
  for (const ext of ['svg', 'png', 'webp', 'jpg']) {
    const f = path.join(__dirname, 'public', 'img', `logo.${ext}`);
    try { await fs.access(f); return res.sendFile(f); } catch {}
  }
  res.status(404).end();
});

// ---------- LAB (/lab.html, protetto da LAB_PASSWORD) ----------
const LAB_PASSWORD = process.env.LAB_PASSWORD;
const labOk = p => LAB_PASSWORD && p === LAB_PASSWORD;

app.get('/api/lab/portrait-prompt', (req, res) => res.json({ prompt: imagePrompt(req.query.style, req.query.genere) }));
app.post('/api/lab/portrait', photoUpload, async (req, res) => {
  try {
    if (!labOk(req.body.password)) return res.status(401).json({ error: 'Password errata' });
    if (!req.file) return res.status(400).json({ error: 'Manca la foto' });
    const t0 = Date.now();
    const prompt = (req.body.prompt || '').trim() || imagePrompt(req.body.style, req.body.genere);
    const initId = await uploadInitImage(req.file.buffer, req.file.mimetype);
    const { url } = await waitForImage(await createGeneration(initId, prompt));
    const img = await fetch(url);
    const b64 = Buffer.from(await img.arrayBuffer()).toString('base64');
    const seconds = Math.round((Date.now() - t0) / 1000);
    console.log(`[lab-ritratto] ${req.body.style}/${req.body.genere} in ${seconds}s`);
    res.json({ image: `data:${img.headers.get('content-type') || 'image/jpeg'};base64,${b64}`, seconds });
  } catch (e) { console.error(e); res.status(500).json({ error: e.message }); }
});

app.get('/api/lab/heygen-voices', async (req, res) => {
  try {
    if (!labOk(req.query.password)) return res.status(401).json({ error: 'Password errata' });
    if (!heygenEnabled()) return res.status(400).json({ error: 'HEYGEN_API_KEY non impostata' });
    const re = String(req.query.lang) === 'en' ? /^en|english/i : /^fr|french|fran/i;
    const { voices, scanned } = await listVoices(re);
    res.json({ scanned, voices: voices.map(v => ({ id: v.voice_id || v.id, name: v.name, language: v.language, gender: v.gender || null, preview: v.preview_audio_url || v.preview_audio || null })) });
  } catch (e) { console.error(e); res.status(500).json({ error: e.message }); }
});

app.get('/api/lab/heygen-video/:videoId', async (req, res) => {
  try {
    if (!labOk(req.query.password)) return res.status(401).json({ error: 'Password errata' });
    res.json(await getVideoRaw(req.params.videoId));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Qualsiasi altro errore: JSON, mai pagine HTML
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'server_error' }); });

app.listen(PORT, () => console.log(`Pronto su http://localhost:${PORT} (immagine: ${MODEL}, video: ${heygenEnabled() ? 'HeyGen' : 'disattivato'}, stili: ${STYLES.length})`));
