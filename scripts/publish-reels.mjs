/* publish-reels.mjs — reel «Pianeta in casa N» generati dalle card della serie K e pubblicati
 * su Facebook (ogni Pagina nella sua lingua) e, per la lingua en, anche su Instagram.
 * Fino a 3 reel al giorno per Pagina (finestra ATP_REEL_GAP_H: 5 h nel workflow, default 20 h), nell'ordine di scaletta:
 * Giove (casa 1→12), poi gli altri pianeti nell'ordine della serie K.
 * Stato: reel/state.json. Prova senza pubblicare: ATP_DRY_RUN=1 node scripts/publish-reels.mjs
 * Secret: FB_PAGE_ID, FB_PAGE_TOKEN (pagine), IG_USER_ID, IG_ACCESS_TOKEN (solo en).
 * Niente di quanto serve a Instagram passa da un URL pubblico: caricamento resumable. */
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tokenDiPagina } from './social.mjs';
import { scanText } from './dialettica-lexicon.mjs';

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
const MEAN = JSON.parse(readFileSync(join(HERE, 'reel', 'meanings.json'), 'utf8'));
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

const SIGNS = JSON.parse(readFileSync(join(HERE, 'reel', 'signs.json'), 'utf8'));
const postsD = JSON.parse(readFileSync(join(REPO, 'ig', 'series-v2.json'), 'utf8')).posts
  .filter((p) => p.series === 'D' && Date.parse(p.at) <= NOW && p.images.length >= 14);
const dPost = (pl, lang) => postsD.filter((p) => planetOf(p) === pl && p.lang === lang).sort((a, b) => b.at.localeCompare(a.at))[0];
const orderD = [...new Set(postsD.filter((p) => p.lang === 'en').sort((a, b) => a.at.localeCompare(b.at)).map((p) => planetOf(p)))].filter((p) => i18n.planets[p]);
function pendingD(lang) {
  for (const pl of orderD) {
    const post = dPost(pl, lang); if (!post) continue;
    const s = state.posted[`${pl}-d-${lang}`] || {};
    const needFb = !s.fb, needIg = lang === 'en' && IG_USER && !s.ig;
    if (needFb || needIg) return { pl, n: 'd', kind: 'D', post, needFb, needIg };
  }
  return null;
}
function pending(lang) {
  const d = pendingD(lang), k = pendingK(lang);
  if (d && (!k || (state.lastKind || {})[lang] === 'K')) return d;
  return k || d;
}
function pendingK(lang) {
  if (lang === 'en' && IG_USER) for (const k of Object.keys(state.posted)) { const s = state.posted[k]; if (k.endsWith('-en') && s.fb && !s.ig && !k.includes('-d-')) { const [pl, n] = k.split('-'); const post = posts.filter((p) => planetOf(p) === pl && p.lang === 'en').sort((x, y) => y.images.length - x.images.length)[0]; if (post) return { pl, n: Number(n), post, needFb: false, needIg: true }; } }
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

function captionD(it, lang) {
  const T = i18n.text[lang], P = i18n.planets[it.pl][lang], U = SIGNS.ui, co = (lang === 'zh' || lang === 'ja') ? '：' : ': ';
  const DGp = SIGNS.dg[it.pl] || {}, rows = [];
  for (let k = 0; k < 12; k++) {
    const st = DGp[k], dl = st ? ` (${SIGNS.dig[st][lang]})` : '';
    rows.push(`${SIGNS.names[k][lang]}${dl}${co}${SIGNS.kw[k][lang]}`);
  }
  return `${U.title[lang].replace('{P}', P)}\n${U.cap[lang]}\n\n${P} = ${MEAN.planets[it.pl][lang]}\n\n${rows.join('\n')}\n\n${U.swipe[lang]}\n\n${U.q[lang].replace('{P}', P)} ${U.c[lang]}\n\n${U.more[lang]}\n\n${U.tags[lang]} #${P.replace(/\s+/g, '')}`;
}
function captionOf(it, lang) {
  if (it.kind === 'D') return captionD(it, lang);
  const T = i18n.text[lang], P = i18n.planets[it.pl][lang], N = String(it.n);
  const H = T.h.replace('{N}', N), co = (lang === 'zh' || lang === 'ja') ? '：' : ': ';
  const g = (k) => (MEAN[k][it.pl] || MEAN[k])[lang] || '';
  const dg = MEAN.dignity[it.pl] && MEAN.dignity[it.pl][N];
  const digTxt = dg ? [].concat(dg).map((s) => MEAN.dig[s][lang]).join(' ') : '';
  const L = MEAN.lab, rows = [
    `${P} = ${MEAN.planets[it.pl][lang]}`,
    `${H} = ${MEAN.houses[N][lang]}`,
    `${L.gift[lang]}${co}${MEAN.gift[it.pl][lang]}`,
    `${L.shadow[lang]}${co}${MEAN.shadow[it.pl][lang]}`,
    digTxt && `${L.dig[lang]}${co}${digTxt}`,
    `${L.ask[lang]}${co}${MEAN.ask[N][lang]}`,
  ].filter(Boolean);
  return `${P} — ${H}\n\n${rows.join('\n')}\n\n${T.q.replace('{P}', P)}\n${T.c}\n\n${T.n}\n\n${T.t} #${P.replace(/\s+/g, '')}`;
}

function renderReelD(it, lang) {
  const dir = join(WORK, `${it.pl}-d-${lang}`); mkdirSync(dir, { recursive: true });
  execFileSync('curl', ['-sfL', '-o', join(dir, 'd1.jpg'), it.post.images[0]]);
  for (let k = 1; k <= 12; k++) execFileSync('curl', ['-sfL', '-o', join(dir, `d${k + 1}.jpg`), it.post.images[k]]);
  const wav = join(WORK, `sfxd-${it.pl}.wav`);
  if (!existsSync(wav)) execFileSync('python3', ['-I', join(HERE, 'reel', 'sfx_d.py'), wav, it.pl], { stdio: 'inherit' });
  execFileSync('python3', ['-I', join(HERE, 'reel', 'reel_d.py'), join(dir, 'd1.jpg'), join(dir, 'reel.mp4'), lang, it.pl, wav, dir], { stdio: 'inherit' });
  return join(dir, 'reel.mp4');
}
function renderReel(it, lang) {
  if (it.kind === 'D') return renderReelD(it, lang);
  const dir = join(WORK, `${it.pl}-${it.n}-${lang}`); mkdirSync(dir, { recursive: true });
  execFileSync('curl', ['-sfL', '-o', join(dir, 'card.jpg'), it.post.images[it.n]]);
  execFileSync('python3', ['-I', join(HERE, 'reel', 'reel3.py'), join(dir, 'card.jpg'), join(dir, 'reel.mp4'), lang, it.pl, join(WORK, 'sfx.wav'), String(it.n)], { stdio: 'inherit' });
  const out = join(dir, 'reel.mp4');

  return out;
}

// Usa il reel pre-prodotto (Release reel-<pianeta>) se esiste, altrimenti lo monta al volo.
function render(it, lang) {
  const caption = captionOf(it, lang);
  const vietata = scanText(caption)[0];
  if (vietata) throw new Error(`didascalia fuori regola: «${vietata.word}» (${vietata.why})`);
  const dir = join(WORK, `${it.pl}-${it.n}-${lang}`); mkdirSync(dir, { recursive: true });
  const out = join(dir, 'reel.mp4');
  const url = it.kind === 'D' ? `https://github.com/${process.env.GITHUB_REPOSITORY}/releases/download/reeld1-${it.pl}/${it.pl}-d-${lang}.mp4` : `https://github.com/${process.env.GITHUB_REPOSITORY}/releases/download/reelv4-${it.pl}/${it.pl}-${it.n}-${lang}.mp4`;
  try { execFileSync('curl', ['-sfL', '-o', out, url]); if (statSync(out).size > 500000) { console.log('  reel pre-prodotto'); return { out, caption }; } } catch {}
  return { out: renderReel(it, lang), caption };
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

if (process.env.ATP_PRERENDER === 'LISTD') { console.log(JSON.stringify(orderD)); process.exit(0); }
if (process.env.ATP_PRERENDER === 'LIST') { console.log(JSON.stringify(order.filter((p) => i18n.planets[p]))); process.exit(0); }
mkdirSync(WORK, { recursive: true });
execFileSync('python3', ['-I', join(HERE, 'reel', 'sfx3.py'), join(WORK, 'sfx.wav')], { stdio: 'inherit' });

if (process.env.ATP_PRERENDER_D) {
  const pl = process.env.ATP_PRERENDER_D, tag = `reeld1-${pl}`, REPO_GH = process.env.GITHUB_REPOSITORY;
  const sh = (a, o = {}) => execFileSync('gh', a, { encoding: 'utf8', ...o });
  try { sh(['release', 'view', tag, '-R', REPO_GH]); } catch { sh(['release', 'create', tag, '-R', REPO_GH, '--title', `Reel D ${pl}`, '--notes', 'Reel pre-prodotti (non modificare a mano)']); }
  const have = new Set(JSON.parse(sh(['release', 'view', tag, '-R', REPO_GH, '--json', 'assets']).trim()).assets.map((a) => a.name));
  const report = []; let bad = 0;
  for (const lang of LANGS) {
    const post = dPost(pl, lang), name = `${pl}-d-${lang}.mp4`;
    if (!post) { report.push(`${pl} ${lang}: nessuna card`); continue; }
    if (have.has(name)) continue;
    try {
      const out = renderReelD({ pl, n: 'd', kind: 'D', post }, lang);
      const pr = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type', '-of', 'json', out], { encoding: 'utf8' }));
      const dur = Number(pr.format.duration), kinds = pr.streams.map((s) => s.codec_type).sort().join(','), size = statSync(out).size;
      if (dur < 33 || dur > 35.5 || kinds !== 'audio,video' || size < 1e6 || size > 80e6) { bad++; report.push(`SOSPETTO ${name}: ${dur}s ${kinds} ${size}B`); continue; }
      const f = join(dirname(out), name); execFileSync('cp', [out, f]);
      sh(['release', 'upload', tag, f, '-R', REPO_GH, '--clobber']); report.push(`ok ${name} ${size}B`);
    } catch (e) { bad++; report.push(`ERRORE ${name}: ${String(e.message).split('\n')[0]}`); }
    execFileSync('rm', ['-rf', join(WORK, `${pl}-d-${lang}`)]);
  }
  console.log(report.join('\n')); process.exit(bad ? 1 : 0);
}
// Modalità pre-produzione: ATP_PRERENDER=<pianeta> → monta le 12 case × 9 lingue, controlla, carica nella Release reel-<pianeta>.
if (process.env.ATP_PRERENDER) {
  const pl = process.env.ATP_PRERENDER, tag = `reelv4-${pl}`, REPO_GH = process.env.GITHUB_REPOSITORY;
  const sh = (a, o = {}) => execFileSync('gh', a, { encoding: 'utf8', ...o });
  try { sh(['release', 'view', tag, '-R', REPO_GH]); } catch { sh(['release', 'create', tag, '-R', REPO_GH, '--title', `Reel ${pl}`, '--notes', 'Reel pre-prodotti (non modificare a mano)']); }
  const have = new Set(JSON.parse(sh(['release', 'view', tag, '-R', REPO_GH, '--json', 'assets']).trim()).assets.map((a) => a.name));
  const report = []; let bad = 0;
  for (const lang of LANGS) {
    const post = posts.filter((p) => planetOf(p) === pl && p.lang === lang).sort((a, b) => b.images.length - a.images.length)[0];
    if (!post || !i18n.planets[pl]) { report.push(`${pl} ${lang}: nessuna card`); continue; }
    for (let k = 1; k <= 12; k++) {
      const name = `${pl}-${k}-${lang}.mp4`;
      if (have.has(name)) continue;
      try {
        const out = renderReel({ pl, n: k, post }, lang);
        const pr = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type', '-of', 'json', out], { encoding: 'utf8' }));
        const dur = Number(pr.format.duration), kinds = pr.streams.map((s) => s.codec_type).sort().join(','), size = statSync(out).size;
        if (dur < 29.5 || dur > 31.5 || kinds !== 'audio,video' || size < 1e6 || size > 60e6) { bad++; report.push(`SOSPETTO ${name}: ${dur}s ${kinds} ${size}B`); continue; }
        const f = join(dirname(out), name); execFileSync('cp', [out, f]);
        sh(['release', 'upload', tag, f, '-R', REPO_GH, '--clobber']);
        report.push(`ok ${name} ${size}B`);
      } catch (e) { bad++; report.push(`ERRORE ${name}: ${String(e.message).split('\n')[0]}`); }
      execFileSync('rm', ['-rf', join(WORK, `${pl}-${k}-${lang}`)]);
    }
  }
  console.log(report.join('\n'));
  process.exit(bad ? 1 : 0);
}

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
      state.posted[key].fb = new Date().toISOString(); state.last[lang] = state.posted[key].fb; (state.lastKind = state.lastKind || {})[lang] = it.kind === 'D' ? 'D' : 'K'; save();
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
