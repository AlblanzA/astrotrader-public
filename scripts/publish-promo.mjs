#!/usr/bin/env node
/**
 * Video promozionali AstroTrader Pro (registrazioni fluide dell'app, dic 2026).
 * Un video al giorno, in ordine, su Pagina Facebook EN (reel), Instagram (reel) e
 * Threads (video). I file stanno in promo/videos/; lo stato in promo/state.json.
 * Non tocca lo stato dei reel di chat B (reel/state.json).
 *
 * Env: FB_PAGE_ID, FB_PAGE_TOKEN, IG_USER_ID, IG_ACCESS_TOKEN, THREADS_USER_ID,
 *      THREADS_ACCESS_TOKEN, GH_TOKEN, GITHUB_REPOSITORY, ATP_DRY_RUN=1 (a secco),
 *      ATP_PROMO_ID (forza un video).
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { REPO_DIR, esigiLessico, tokenDiPagina } from './social.mjs';

const DRY = process.env.ATP_DRY_RUN === '1';
const FB = 'https://graph.facebook.com/v21.0', IGG = 'https://graph.instagram.com/v21.0', THG = 'https://graph.threads.net/v1.0';
const REPO = process.env.GITHUB_REPOSITORY || 'AlblanzA/astrotrader-public';
const STATE = join(REPO_DIR, 'promo', 'state.json');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SITE = 'https://astrotraderpro.com';
const TAGS = '#astrology #natalchart #birthchart #zodiac #planets';

// Ordine di uscita: un video per giorno.
const VIDEOS = [
  { id: 'teaser', yt: 'https://youtube.com/shorts/tacdUZX4AB8',
    text: 'The sky moving live on the wheel, your natal chart in seconds, astrology for 176 nations. Free, no sign-up.' },
  { id: 'sky', yt: 'https://youtube.com/shorts/ELibdcJcE5Y',
    text: 'Press play and watch the planets and the Moon move across the wheel, computed live. The real sky of the moment, at normal speed.' },
  { id: 'natal', yt: 'https://youtube.com/shorts/K2mftGqyBfE',
    text: 'Your natal chart, free in seconds. Date, time and city: the wheel is drawn live with houses, planets, aspects and today\'s transits, then the full reading.' },
  { id: 'world', yt: 'https://youtube.com/shorts/ckIGVjm93s4',
    text: 'Astrology for every nation. Tap a sign and its countries light up on the globe; open a country and read its ruling sign, the quality of its sky and the collective themes to watch. Interpretation of collective themes, not financial advice.' },
  { id: 'sky-fast', yt: 'https://youtube.com/shorts/FI6e548ub7w',
    text: 'The same live sky in fast-forward: the planets and the Moon racing across the wheel.' },
];

const caption = (v) => `${v.text}\n\nTry it free: ${SITE}\n\n${TAGS}`;
const threadsText = (v) => `${v.text}\n\nTry it free: ${SITE}`.slice(0, 480);

async function j(url, opt) {
  const r = await fetch(url, opt); const x = await r.json().catch(() => ({}));
  if (!r.ok || x.error) throw new Error(`${url.split('?')[0]} -> ${r.status} ${JSON.stringify(x.error || x)}`);
  return x;
}
const fileUrl = (v) => `https://raw.githubusercontent.com/${REPO}/main/promo/videos/astrotraderpro-${v.id}.mp4`;

const download = (v) => join(REPO_DIR, 'promo', 'videos', `astrotraderpro-${v.id}.mp4`);
// IG e Threads vogliono un URL diretto senza redirect: copia su branch media (come publish-reels).
async function hostRaw(file, key) {
  const path = 'promo/' + key + '.mp4', api = `https://api.github.com/repos/${REPO}/contents/${path}`;
  const H = { Authorization: 'Bearer ' + process.env.GH_TOKEN, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json', 'User-Agent': 'atp-promo' };
  let sha; const ex = await fetch(api + '?ref=media', { headers: H }); if (ex.ok) sha = (await ex.json()).sha;
  await j(api, { method: 'PUT', headers: H, body: JSON.stringify({ message: 'promo ' + key, content: readFileSync(file).toString('base64'), branch: 'media', sha }) });
  await sleep(10000);
  return `https://raw.githubusercontent.com/${REPO}/media/${path}`;
}
async function postFb(file, text, pageId) {
  const page = pageId || process.env.FB_PAGE_ID, tok = await tokenDiPagina(FB, page, process.env.FB_PAGE_TOKEN);
  const s = await j(`${FB}/${page}/video_reels`, { method: 'POST', body: new URLSearchParams({ upload_phase: 'start', access_token: tok }) });
  const buf = readFileSync(file);
  await j(s.upload_url, { method: 'POST', headers: { Authorization: `OAuth ${tok}`, offset: '0', file_size: String(buf.length) }, body: buf });
  await j(`${FB}/${page}/video_reels`, { method: 'POST', body: new URLSearchParams({ upload_phase: 'finish', video_id: s.video_id, video_state: 'PUBLISHED', description: text, access_token: tok }) });
  return s.video_id;
}
async function postIg(url, text) {
  const U = process.env.IG_USER_ID, T = process.env.IG_ACCESS_TOKEN;
  const c = await j(`${IGG}/${U}/media`, { method: 'POST', body: new URLSearchParams({ media_type: 'REELS', video_url: url, caption: text, share_to_feed: 'true', access_token: T }) });
  for (let i = 0; i < 40; i++) {
    const s = await j(`${IGG}/${c.id}?fields=status_code&access_token=${encodeURIComponent(T)}`);
    if (s.status_code === 'FINISHED') break; if (s.status_code === 'ERROR') throw new Error('IG container ERROR');
    await sleep(6000);
  }
  return (await j(`${IGG}/${U}/media_publish`, { method: 'POST', body: new URLSearchParams({ creation_id: c.id, access_token: T }) })).id;
}
async function postThreads(url, text) {
  const U = process.env.THREADS_USER_ID || 'me', T = process.env.THREADS_ACCESS_TOKEN;
  const c = await j(`${THG}/${U}/threads`, { method: 'POST', body: new URLSearchParams({ media_type: 'VIDEO', video_url: url, text, access_token: T }) });
  for (let i = 0; i < 60; i++) {
    const s = await j(`${THG}/${c.id}?fields=status,error_message&access_token=${encodeURIComponent(T)}`);
    if (s.status === 'FINISHED') break; if (s.status === 'ERROR' || s.status === 'EXPIRED') throw new Error('Threads ' + s.status + ' ' + (s.error_message || ''));
    await sleep(8000);
  }
  return (await j(`${THG}/${U}/threads_publish`, { method: 'POST', body: new URLSearchParams({ creation_id: c.id, access_token: T }) })).id;
}

const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : { posted: {} };
const save = () => { mkdirSync(join(REPO_DIR, 'promo'), { recursive: true }); writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n'); };
// Sostituzione: promo/delete.json {"ids": ["teaser"], "done": false} cancella i post di quei video e li ripubblica.
const DEL = join(REPO_DIR, 'promo', 'delete.json');
if (!DRY && existsSync(DEL)) {
  const dl = JSON.parse(readFileSync(DEL, 'utf8'));
  if (!dl.done) {
    for (const id of dl.ids || []) {
      const st0 = state.posted[id] || {};
      const res = {};
      if (st0.fb) { try { const tok = await tokenDiPagina(FB, process.env.FB_PAGE_ID, process.env.FB_PAGE_TOKEN); await j(`${FB}/${st0.fb.id}?access_token=${encodeURIComponent(tok)}`, { method: 'DELETE' }); res.fb = 'deleted'; } catch (e) { res.fb = 'ERR ' + e.message; } }
      if (st0.threads) { try { await j(`${THG}/${st0.threads.id}?access_token=${encodeURIComponent(process.env.THREADS_ACCESS_TOKEN)}`, { method: 'DELETE' }); res.threads = 'deleted'; } catch (e) { res.threads = 'ERR ' + e.message; } }
      if (st0.ig) { try { await j(`${IGG}/${st0.ig.id}?access_token=${encodeURIComponent(process.env.IG_ACCESS_TOKEN)}`, { method: 'DELETE' }); res.ig = 'deleted'; } catch (e) { res.ig = 'ERR ' + e.message; } }
      console.log(`  cancellazione ${id}: ${JSON.stringify(res)}`);
      (state.replaced = state.replaced || {})[id] = { old: st0, result: res, at: new Date().toISOString() };
      delete state.posted[id];
    }
    dl.done = true; writeFileSync(DEL, JSON.stringify(dl, null, 2) + '\n'); save();
  }
}
const today = new Date().toISOString().slice(0, 10);
const forced = process.env.ATP_PROMO_ID;
for (const t of VIDEOS) { esigiLessico(caption(t), 'promo ' + t.id); }
const CAP = JSON.parse(readFileSync(join(REPO_DIR, 'promo', 'captions.json'), 'utf8'));
const PAGES = JSON.parse(readFileSync(join(REPO_DIR, 'fb', 'pages.json'), 'utf8'));
const langText = (lang, id) => `${CAP[lang][id]}\n\n${CAP._try[lang]}: ${SITE}\n\n${CAP._tags[lang]}`;
for (const lang of Object.keys(PAGES)) for (const t of VIDEOS) esigiLessico(langText(lang, t.id), `promo ${lang} ${t.id}`);
const errors = [];

// 1) canali inglesi: Pagina FB EN, Instagram, Threads
const enToday = Object.values(state.posted).some((p) => p.day === today && p.done);
const v = forced ? VIDEOS.find((x) => x.id === forced) : VIDEOS.find((x) => !(state.posted[x.id] || {}).done);
if (!v) console.log('Promo EN: tutti i video pubblicati.');
else if (enToday && !forced) console.log('Promo EN: già pubblicato oggi.');
else {
  console.log(`Promo EN ${v.id}\n${caption(v)}`);
  if (!DRY) {
    const st = (state.posted[v.id] = state.posted[v.id] || {});
    const file = download(v);
    let raw = fileUrl(v);
    for (const [ch, fn] of [
      ['fb', () => postFb(file, caption(v))],
      ['ig', async () => postIg(raw || (raw = await hostRaw(file, v.id)), caption(v))],
      ['threads', async () => postThreads(raw || (raw = await hostRaw(file, v.id)), threadsText(v))],
    ]) {
      if (st[ch]) { console.log(`  ${ch}: già fatto`); continue; }
      try { const id = await fn(); st[ch] = { id, at: new Date().toISOString() }; console.log(`  ${ch} ok ${id}`); save(); }
      catch (e) { errors.push(ch); console.log(`  ${ch} ERRORE ${e.message}`); }
    }
    st.day = today; st.done = true; save();
  }
}

// 2) Pagine Facebook per lingua: video con didascalie tradotte (branch promo-media, promo/<lang>/)
state.lang = state.lang || {};
for (const lang of Object.keys(PAGES)) {
  const ls = (state.lang[lang] = state.lang[lang] || {});
  if (ls.lastDay === today && !forced) { console.log(`Promo ${lang}: già pubblicato oggi.`); continue; }
  const vv = forced ? VIDEOS.find((x) => x.id === forced) : VIDEOS.find((x) => !ls[x.id]);
  if (!vv) { console.log(`Promo ${lang}: tutti i video pubblicati.`); continue; }
  const text = langText(lang, vv.id);
  console.log(`Promo ${lang} ${vv.id}`);
  if (DRY) continue;
  try {
    const url = `https://raw.githubusercontent.com/${REPO}/promo-media/promo/${lang}/astrotraderpro-${vv.id}.mp4`;
    const r = await fetch(url); if (!r.ok) throw new Error('video ' + url + ' ' + r.status);
    const f = `/tmp/promo-${lang}-${vv.id}.mp4`; writeFileSync(f, Buffer.from(await r.arrayBuffer()));
    const id = await postFb(f, text, PAGES[lang]);
    ls[vv.id] = { id, at: new Date().toISOString() }; ls.lastDay = today; console.log(`  fb ${lang} ok ${id}`); save();
  } catch (e) { errors.push('fb_' + lang); console.log(`  fb ${lang} ERRORE ${e.message}`); }
}
if (!DRY) save();
if (errors.length) { console.log('::warning::Promo canali non riusciti: ' + errors.join(', ')); }
