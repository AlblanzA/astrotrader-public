/* publish-reels.mjs — reel «Pianeta in casa N» generati dalle card della serie K e pubblicati
 * su Facebook (ogni Pagina nella sua lingua) e, per la lingua en, anche su Instagram.
 * Un reel al giorno per Pagina (finestra ATP_REEL_GAP_H, default 20 h), nell'ordine di scaletta:
 * Giove (casa 1→12), poi gli altri pianeti nell'ordine della serie K.
 * Stato: reel/state.json. Prova senza pubblicare: ATP_DRY_RUN=1 node scripts/publish-reels.mjs
 * Secret: FB_PAGE_ID, FB_PAGE_TOKEN (pagine), IG_USER_ID, IG_ACCESS_TOKEN (solo en).
 * Niente di quanto serve a Instagram passa da un URL pubblico: caricamento resumable. */
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tokenDiPagina } from './social.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..');
const DRY = process.env.ATP_DRY_RUN === '1';
const GAP_H = Number(process.env.ATP_REEL_GAP_H || 20);
const NOW = process.env.ATP_NOW ? Date.parse(process.env.ATP_NOW) : Date.now();
const LANGS = (process.env.ATP_REEL_LANGS || 'en,it,es,pt,fr,ru,zh,ja,hi').split(',');
const MAX = Number(process.env.ATP_REEL_MAX || 99);
const FB = 'https://graph.facebook.com/v21.0';
const IGG = 'https://graph.instagram.com/v21.0';
const STATE = join(REPO, 'reel', 'state.json');
const WORK = process.env.ATP_REEL_WORK || '/tmp/reels';
const i18n = JSON.parse(readFileSync(join(HERE, 'reel', 'i18n.json'), 'utf8'));
const pages = { ...JSON.parse(readFileSync(join(REPO, 'fb', 'pages.json'), 'utf8')), en: process.env.FB_PAGE_ID };
const IG_USER = process.env.IG_USER_ID, IG_TOKEN = process.env.IG_ACCESS_TOKEN, USER_TOKEN = process.env.FB_PAGE_TOKEN;
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : { posted: {}, last: {} };
const save = () => { if (!DRY) writeFileSync(STATE, JSON.stringify(state, null, 1)); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const posts = JSON.parse(readFileSync(join(REPO, 'ig', 'series-v2.json'), 'utf8')).posts
  .filter((p) => p.series === 'K' && Date.parse(p.at) <= NOW && p.images.length >= 13);
const planetOf = (p) => p.id.split('_')[1].replace(/-[a-z-]+$/, '');
const order = [...new Set(['giove', ...posts.filter((p) => p.lang === 'en').sort((a, b) => a.at.localeCompare(b.at)).map(planetOf)])];

function pending(lang) {
  if (lang === 'en' && IG_USER) for (const k of Object.keys(state.posted)) { const s = state.posted[k]; if (k.endsWith('-en') && s.fb && !s.ig) { const [pl, n] = k.split('-'); const post = posts.filter((p) => planetOf(p) === pl && p.lang === 'en').sort((x, y) => y.images.length - x.images.length)[0]; if (post) return { pl, n: Number(n), post, needFb: false, needIg: true }; } }
  for (const pl of order) {
    const post = posts.filter((p) => planetOf(p) === pl && (p.lang === lang || (lang === 'zh' && p.lang === 'zh-tw' && false)))
      .sort((a, b) => b.images.length - a.images.length)[0];
    if (!post || !i18n.planets[pl]) continue;
    for (let n = 1; n <= 12; n++) {
      const s = state.posted[`${pl}-${n}-${lang}`] || {};
      const needFb = !s.fb, needIg = lang === 'en' && IG_USER && !s.ig;
      if (needFb || needIg) return { pl, n, post, needFb, needIg };
    }
  }
  return null;
}

function render(it, lang) {
  const dir = join(WORK, `${it.pl}-${it.n}-${lang}`); mkdirSync(dir, { recursive: true });
  execFileSync('curl', ['-sfL', '-o', join(dir, 'card.jpg'), it.post.images[it.n]]);
  const T = i18n.text[lang], P = i18n.planets[it.pl][lang];
  execFileSync('python3', ['-I', join(HERE, 'reel', 'frames.py'), join(dir, 'card.jpg'), join(dir, 'f'), lang, it.pl], { stdio: 'inherit' });
  const out = join(dir, 'reel.mp4');
  execFileSync('bash', [join(HERE, 'reel', 'build.sh'), join(dir, 'f'), join(WORK, 'ambient.m4a'), out], { stdio: 'inherit' });
  const caption = `${P} — ${T.h.replace('{N}', it.n)}\n\n${T.q.replace('{P}', P)}\n${T.c}\n\n${T.n.replace(/^[^:：]*[:：]\s*/, 'https://')}\n\n${T.t} #${it.pl}`;
  return { out, caption };
}

async function j(url, opt) {
  const r = await fetch(url, opt); const x = await r.json().catch(() => ({}));
  if (!r.ok || x.error) throw new Error(`${url.split('?')[0]} -> ${r.status} ${JSON.stringify(x.error || x)}`);
  return x;
}
async function postFb(page, token, file, caption) {
  const s = await j(`${FB}/${page}/video_reels`, { method: 'POST', body: new URLSearchParams({ upload_phase: 'start', access_token: token }) });
  const buf = readFileSync(file);
  await j(s.upload_url, { method: 'POST', headers: { Authorization: `OAuth ${token}`, offset: '0', file_size: String(buf.length) }, body: buf });
  await j(`${FB}/${page}/video_reels`, { method: 'POST', body: new URLSearchParams({ upload_phase: 'finish', video_id: s.video_id, video_state: 'PUBLISHED', description: caption, access_token: token }) });
  return s.video_id;
}
async function hostVideo(file, key) {
  const repo = process.env.GITHUB_REPOSITORY, gh = process.env.GH_TOKEN, path = 'reels/' + key + '.mp4';
  const api = 'https://api.github.com/repos/' + repo + '/contents/' + path;
  const H = { Authorization: 'Bearer ' + gh, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json', 'User-Agent': 'atp-reels' };
  let sha; const ex = await fetch(api + '?ref=media', { headers: H }); if (ex.ok) sha = (await ex.json()).sha;
  await j(api, { method: 'PUT', headers: H, body: JSON.stringify({ message: 'reel ' + key, content: readFileSync(file).toString('base64'), branch: 'media', sha }) });
  await sleep(10000);
  return 'https://raw.githubusercontent.com/' + repo + '/media/' + path;
}
async function postIg(file, caption, key) {
  const url = await hostVideo(file, key);
  const c = await j(IGG + '/' + IG_USER + '/media', { method: 'POST', body: new URLSearchParams({ media_type: 'REELS', video_url: url, caption, share_to_feed: 'true', access_token: IG_TOKEN }) });
  for (let i = 0; i < 40; i++) {
    const s = await j(IGG + '/' + c.id + '?fields=status_code&access_token=' + encodeURIComponent(IG_TOKEN));
    if (s.status_code === 'FINISHED') break;
    if (s.status_code === 'ERROR') throw new Error('IG container ERROR');
    await sleep(6000);
  }
  return (await j(IGG + '/' + IG_USER + '/media_publish', { method: 'POST', body: new URLSearchParams({ creation_id: c.id, access_token: IG_TOKEN }) })).id;
}

mkdirSync(WORK, { recursive: true });
execFileSync('bash', ['-c', `[ -f ${WORK}/ambient.m4a ] || (python3 -I ${HERE}/reel/ambient.py ${WORK}/ambient.wav 60 && ffmpeg -y -loglevel error -i ${WORK}/ambient.wav -c:a aac -b:a 160k ${WORK}/ambient.m4a)`], { stdio: 'inherit' });

let n = 0, failed = 0;
for (const lang of LANGS) {
  if (n >= MAX) break;
  const it = pending(lang);
  if (!it) { console.log(`${lang}: coda vuota`); continue; }
  const last = state.last[lang] ? Date.parse(state.last[lang]) : 0;
  const fbOk = it.needFb && (NOW - last) / 36e5 >= GAP_H;
  if (!fbOk && !it.needIg) { console.log(`${lang}: reel di oggi già uscito`); continue; }
  const key = `${it.pl}-${it.n}-${lang}`;
  try {
    const { out, caption } = render(it, lang);
    console.log(`${key}: ${statSync(out).size} byte`);
    if (DRY) { console.log(caption); n++; continue; }
    state.posted[key] = state.posted[key] || {};
    if (fbOk && pages[lang]) {
      const tok = await tokenDiPagina(FB, pages[lang], USER_TOKEN);
      const id = await postFb(pages[lang], tok, out, caption);
      state.posted[key].fb = new Date().toISOString(); state.last[lang] = state.posted[key].fb; save();
      console.log(`  FB ok ${id}`);
    }
    if (it.needIg) {
      const id = await postIg(out, caption, key);
      state.posted[key].ig = new Date().toISOString(); save(); console.log(`  IG ok ${id}`);
    }
    n++;
  } catch (e) { failed++; console.error(`::error::${key}: ${e.message}`); }
}
if (failed) process.exit(1);
