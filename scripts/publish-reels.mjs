/* publish-reels.mjs — reel «Pianeta in casa N» generati dalle card della serie K e pubblicati
 * su Facebook (ogni Pagina nella sua lingua) e, per la lingua en, anche su Instagram.
 * Fino a 3 reel al giorno per Pagina (finestra ATP_REEL_GAP_H: 5 h nel workflow, default 20 h). Precedenza agli approfondimenti (E) in en,it,es,pt,fr: 2 E ogni reel veloce (K/D alternati); nelle altre lingue E parte a coda veloce esaurita (ATP_DEEP_LANGS).
 * Giove (casa 1→12), poi gli altri pianeti nell'ordine della serie K.
 * Stato: reel/state.json. Prova senza pubblicare: ATP_DRY_RUN=1 node scripts/publish-reels.mjs
 * Secret: FB_PAGE_ID, FB_PAGE_TOKEN (pagine), IG_USER_ID, IG_ACCESS_TOKEN (solo en).
 * Niente di quanto serve a Instagram passa da un URL pubblico: caricamento resumable. */
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync, readdirSync } from 'node:fs';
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
const TH_USER = process.env.THREADS_USER_ID || 'me', TH_TOKEN = process.env.THREADS_ACCESS_TOKEN;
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

// ---- Serie E: reel di approfondimento (master in scripts/reel/deep/masters, 9 lingue, motore reel_deep.py) ----
const DEEP_DIR = join(HERE, 'reel', 'deep'), DUI = JSON.parse(readFileSync(join(DEEP_DIR, 'ui.json'), 'utf8')), DHT = JSON.parse(readFileSync(join(DEEP_DIR, 'hashtags.json'), 'utf8'));
const LI = (lang) => DUI.langs.indexOf(lang);
const PLR = ['sole', 'luna', 'mercurio', 'venere', 'marte', 'giove', 'saturno', 'urano', 'nettuno', 'plutone', 'chirone'];
const SGR = ['ariete', 'toro', 'gemelli', 'cancro', 'leone', 'vergine', 'bilancia', 'scorpione', 'sagittario', 'capricorno', 'acquario', 'pesci'];
const CATR = { planet: 0, node: 1, lot: 2, angles: 3, retro: 4, sign: 5, house: 6 };
const masterOf = (id) => JSON.parse(readFileSync(join(DEEP_DIR, 'masters', id + '.json'), 'utf8'));
const deepIds = existsSync(join(DEEP_DIR, 'masters')) ? readdirSync(join(DEEP_DIR, 'masters')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).map((id) => {
  const c = masterOf(id).slides[0].cat, [a, b] = id.split('-'); const pr = PLR.indexOf(a), sr = SGR.indexOf(b), hr = /^casa(\d+)$/.test(b || '') ? Number(b.slice(4)) : 0;
  return { id, k: [CATR[c] ?? 9, pr < 0 ? 99 : pr, sr < 0 ? hr : sr, id] };
}).sort((x, y) => { for (let i = 0; i < 4; i++) if (x.k[i] !== y.k[i]) return x.k[i] < y.k[i] ? -1 : 1; return 0; }).map((x) => x.id) : [];
const deepGroup = (id) => id.split('-')[0];
const deepGroups = [...new Set(deepIds.map(deepGroup))];
function pendingE(lang) {
  for (const id of deepIds) {
    const s = state.posted[`${id}-e-${lang}`] || {};
    const needFb = !s.fb, needIg = lang === 'en' && IG_USER && !s.ig, needTh = lang === 'en' && TH_TOKEN && !s.th;
    if (needFb || needIg || needTh) return { pl: id, n: 'e', kind: 'E', needFb, needIg, needTh };
  }
  return null;
}
const tagify = (t) => String(t).replace(/\([^)]*\)/g, '').replace(/[^\p{L}\p{N}\p{M}]+/gu, '');
function topicTags(id, lang, m) {
  const out = []; const [a, b] = id.split('-'), T = i18n.text[lang];
  if (i18n.planets[a]) out.push(tagify(i18n.planets[a][lang]));
  const si = SGR.indexOf(b); if (si >= 0) out.push(tagify(SIGNS.names[si][lang]));
  const hm = /^casa(\d+)$/.exec(b || ''); if (hm) out.push(tagify(T.h.replace('{N}', hm[1])));
  out.push(tagify(m.slides[0].title[LI(lang)]));
  if (lang === 'en') for (const h of m.hashtags || []) out.push(tagify(h));
  return out.filter(Boolean);
}
function hashtagsE(id, lang, m, max) {
  const trad = (m.slides[0].trad || []).map((t) => DHT.trad[t][lang]);
  const all = [...topicTags(id, lang, m), ...DHT.base[lang].slice(0, 4), ...trad, DHT.brand];
  const seen = new Set(), tags = [];
  for (const t of all) { const k = t.toLowerCase(); if (!seen.has(k)) { seen.add(k); tags.push('#' + t); } }
  return tags.slice(0, max);
}
function captionE(it, lang, max = 14) {
  const m = masterOf(it.pl), i = LI(lang), co = (lang === 'zh' || lang === 'ja') ? '：' : ': ';
  const cv = m.slides[0], close = m.slides[m.slides.length - 1], T = i18n.text[lang];
  const trad = (cv.trad || []).map((t) => DUI.trad[t][i]).join(' · ');
  const title = cv.title[i];
  const bul = m.slides.filter((s) => s.kind === 'page').slice(0, 5).map((s) => {
    const tg = Array.isArray(s.tag) ? s.tag[i] : DUI.tag[s.tag][i];
    return `• ${tg}${co}${s.head[i]}`;
  });
  const q = close.q[i], sub = close.sub[i];
  const mk = (b) => `${title} — ${DUI.stmt[i]}\n${trad}\n\n${b.length ? b.join('\n') + '\n\n' : ''}${q}\n${sub}\n\n${T.n}\n\n${hashtagsE(it.pl, lang, m, max).join(' ')}`;
  // il lessico di mercato scatta anche su «Bull» (il Toro celeste): le righe incriminate si tolgono dalla didascalia
  let b = bul; const bad = scanText(mk(b));
  if (bad.length) b = bul.filter((l) => !bad.some((x) => l.includes(x.word)));
  if (scanText(mk(b)).length) b = [];
  return mk(b);
}
function captionThreads(it) {
  const m = masterOf(it.pl), cv = m.slides[0], close = m.slides[m.slides.length - 1];
  const trad = (cv.trad || []).map((t) => DUI.trad[t][0]).join(', ');
  const tg = hashtagsE(it.pl, 'en', m, 3).slice(0, 2).join(' ');
  return `${cv.title[0]}: a reading through ${trad} astrology.\n\n${close.q[0]}\n\nFree natal chart: astrotraderpro.com\n${tg}`.slice(0, 495);
}
function renderReelE(it, lang) {
  const dir = join(WORK, `${it.pl}-e-${lang}`); mkdirSync(dir, { recursive: true });
  const out = join(dir, 'reel.mp4');
  execFileSync('python3', ['-I', join(HERE, 'reel', 'reel_deep.py'), join(DEEP_DIR, 'masters', it.pl + '.json'), out, lang], { stdio: 'inherit' });
  return out;
}
function pendingD(lang) {
  for (const pl of orderD) {
    const post = dPost(pl, lang); if (!post) continue;
    const s = state.posted[`${pl}-d-${lang}`] || {};
    const needFb = !s.fb, needIg = lang === 'en' && IG_USER && !s.ig;
    if (needFb || needIg) return { pl, n: 'd', kind: 'D', post, needFb, needIg };
  }
  return null;
}
// Approfondimenti (E) con precedenza: nelle lingue DEEP_LANGS escono 2 E ogni reel veloce (K/D alternati);
// nelle altre lingue (testi in attesa di revisione madrelingua) E parte solo a coda veloce esaurita.
const DEEP_LANGS = (process.env.ATP_DEEP_LANGS || 'en,it,es,pt,fr').split(',');
function pending(lang) {
  if (process.env.ATP_DEEP_ONLY) return pendingE(lang);
  const d = pendingD(lang), k = pendingK(lang);
  const q = d && (!k || (state.lastKind || {})[lang] === 'K') ? d : (k || d);
  if (DEEP_LANGS.includes(lang)) {
    const e = pendingE(lang);
    if (e && (!q || ((state.eRun || {})[lang] || 0) < 2)) return e;
  }
  return q || pendingE(lang);
}
function pendingK(lang) {
  if (lang === 'en' && IG_USER) for (const k of Object.keys(state.posted)) { const s = state.posted[k]; if (k.endsWith('-en') && s.fb && !s.ig && !k.includes('-d-') && !k.includes('-e-')) { const [pl, n] = k.split('-'); const post = posts.filter((p) => planetOf(p) === pl && p.lang === 'en').sort((x, y) => y.images.length - x.images.length)[0]; if (post) return { pl, n: Number(n), post, needFb: false, needIg: true }; } }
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
  if (it.kind === 'E') return captionE(it, lang);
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
  if (it.kind === 'E') return renderReelE(it, lang);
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
  const url = it.kind === 'E' ? `https://github.com/${process.env.GITHUB_REPOSITORY}/releases/download/reele1-${deepGroup(it.pl)}/${it.pl}-${lang}.mp4` : it.kind === 'D' ? `https://github.com/${process.env.GITHUB_REPOSITORY}/releases/download/reeld1-${it.pl}/${it.pl}-d-${lang}.mp4` : `https://github.com/${process.env.GITHUB_REPOSITORY}/releases/download/reelv4-${it.pl}/${it.pl}-${it.n}-${lang}.mp4`;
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
const HOSTED = new Map();
async function hostFile(file, key, ext = 'mp4') {
  const hk = key + '.' + ext; if (HOSTED.has(hk)) return HOSTED.get(hk);
  const repo = process.env.GITHUB_REPOSITORY, gh = process.env.GH_TOKEN, path = 'reels/' + hk;
  const api = 'https://api.github.com/repos/' + repo + '/contents/' + path;
  const H = { Authorization: 'Bearer ' + gh, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json', 'User-Agent': 'atp-reels' };
  let sha; const ex = await fetch(api + '?ref=media', { headers: H }); if (ex.ok) sha = (await ex.json()).sha;
  await j(api, { method: 'PUT', headers: H, body: JSON.stringify({ message: 'reel ' + hk, content: readFileSync(file).toString('base64'), branch: 'media', sha }) });
  await sleep(10000);
  const u = 'https://raw.githubusercontent.com/' + repo + '/media/' + path; HOSTED.set(hk, u); return u;
}
const hostVideo = (file, key) => hostFile(file, key, 'mp4');
async function postIg(file, caption, key, cover) {
  const url = await hostVideo(file, key);
  const prm = { media_type: 'REELS', video_url: url, caption, share_to_feed: 'true', access_token: IG_TOKEN };
  if (cover) prm.cover_url = await hostFile(cover, key, 'jpg');
  const c = await j(IGG + '/' + IG_USER + '/media', { method: 'POST', body: new URLSearchParams(prm) });
  for (let i = 0; i < 40; i++) {
    const s = await j(IGG + '/' + c.id + '?fields=status_code&access_token=' + encodeURIComponent(IG_TOKEN));
    if (s.status_code === 'FINISHED') break;
    if (s.status_code === 'ERROR') throw new Error('IG container ERROR');
    await sleep(6000);
  }
  return (await j(IGG + '/' + IG_USER + '/media_publish', { method: 'POST', body: new URLSearchParams({ creation_id: c.id, access_token: IG_TOKEN }) })).id;
}


const THG = 'https://graph.threads.net/v1.0';
async function postThreads(file, text, key) {
  const url = await hostVideo(file, key);
  const c = await j(THG + '/' + TH_USER + '/threads', { method: 'POST', body: new URLSearchParams({ media_type: 'VIDEO', video_url: url, text, access_token: TH_TOKEN }) });
  for (let i = 0; i < 60; i++) {
    const st = await j(THG + '/' + c.id + '?fields=status,error_message&access_token=' + encodeURIComponent(TH_TOKEN));
    if (st.status === 'FINISHED') break;
    if (st.status === 'ERROR' || st.status === 'EXPIRED') throw new Error('Threads container ' + st.status + ' ' + (st.error_message || ''));
    await sleep(8000);
  }
  return (await j(THG + '/' + TH_USER + '/threads_publish', { method: 'POST', body: new URLSearchParams({ creation_id: c.id, access_token: TH_TOKEN }) })).id;
}
async function fbThumb(videoId, token, file) {
  try {
    const f = new FormData(); f.append('source', new Blob([readFileSync(file)], { type: 'image/jpeg' }), 'cover.jpg'); f.append('is_preferred', 'true'); f.append('access_token', token);
    const r = await fetch(`${FB}/${videoId}/thumbnails`, { method: 'POST', body: f }); console.log('  FB miniatura', r.status);
  } catch (e) { console.log('  FB miniatura non impostata:', e.message); }
}
function coverOf(out) {
  const jpg = out.replace(/\.mp4$/, '-cover.jpg');
  try { execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '0.2', '-i', out, '-frames:v', '1', '-q:v', '3', jpg]); return jpg; } catch { return null; }
}

if (process.env.ATP_PRERENDER === 'LISTE') { console.log(JSON.stringify(deepGroups)); process.exit(0); }
if (process.env.ATP_PRERENDER === 'LISTD') { console.log(JSON.stringify(orderD)); process.exit(0); }
if (process.env.ATP_PRERENDER === 'LIST') { console.log(JSON.stringify(order.filter((p) => i18n.planets[p]))); process.exit(0); }
mkdirSync(WORK, { recursive: true });
execFileSync('python3', ['-I', join(HERE, 'reel', 'sfx3.py'), join(WORK, 'sfx.wav')], { stdio: 'inherit' });

if (process.env.ATP_PRERENDER_E) {
  const grp = process.env.ATP_PRERENDER_E, tag = `reele1-${grp}`, REPO_GH = process.env.GITHUB_REPOSITORY;
  const sh = (a, o = {}) => execFileSync('gh', a, { encoding: 'utf8', ...o });
  try { sh(['release', 'view', tag, '-R', REPO_GH]); } catch { try { sh(['release', 'create', tag, '-R', REPO_GH, '--title', `Reel E ${grp}`, '--notes', 'Reel di approfondimento pre-prodotti (non modificare a mano)']); } catch { await sleep(5000); } }
  const have = new Set(JSON.parse(sh(['release', 'view', tag, '-R', REPO_GH, '--json', 'assets']).trim()).assets.map((a) => a.name));
  const report = []; let bad = 0;
  for (const id of deepIds.filter((x) => deepGroup(x) === grp)) for (const lang of LANGS) {
    const name = `${id}-${lang}.mp4`; if (have.has(name)) continue;
    try {
      const out = renderReelE({ pl: id }, lang);
      const pr = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type', '-of', 'json', out], { encoding: 'utf8' }));
      const dur = Number(pr.format.duration), kinds = pr.streams.map((x) => x.codec_type).sort().join(','), size = statSync(out).size;
      if (dur < 50 || dur > 125 || kinds !== 'audio,video' || size < 1e6 || size > 90e6) { bad++; report.push(`SOSPETTO ${name}: ${dur}s ${kinds} ${size}B`); continue; }
      const f = join(dirname(out), name); execFileSync('cp', [out, f]);
      sh(['release', 'upload', tag, f, '-R', REPO_GH, '--clobber']); report.push(`ok ${name} ${Math.round(dur)}s ${size}B`);
    } catch (e) { bad++; report.push(`ERRORE ${name}: ${String(e.message).split('\n')[0]}`); }
    execFileSync('rm', ['-rf', join(WORK, `${id}-e-${lang}`)]);
  }
  console.log(report.join('\n')); process.exit(bad ? 1 : 0);
}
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

if (process.env.ATP_CAPTION_ALL) {
  let bad = 0, mx = 0, tot = 0;
  for (const id of deepIds) for (const lang of LANGS) { const c = captionE({ pl: id }, lang); tot++; mx = Math.max(mx, c.length); const v = scanText(c); if (v.length) { bad++; console.log(id, lang, v[0].word); } if (lang === 'en') { const t = captionThreads({ pl: id }); if (t.length > 500 || scanText(t).length) { bad++; console.log('threads', id); } } }
  console.log({ tot, bad, maxLen: mx }); process.exit(bad ? 1 : 0);
}
let n = 0, failed = 0;
for (const lang of LANGS) {
  if (n >= MAX) break;
  const it = pending(lang);
  if (!it) { console.log(`${lang}: coda vuota`); continue; }
  const last = state.last[lang] ? Date.parse(state.last[lang]) : 0;
  const fbOk = it.needFb && (NOW - last) / 36e5 >= GAP_H;
  if (!fbOk && !it.needIg && !it.needTh) { console.log(`${lang}: reel di oggi già uscito`); continue; }
  const key = `${it.pl}-${it.n}-${lang}`;
  if (process.env.ATP_CAPTION_ONLY) { console.log(`--- ${lang} ${it.pl}\n` + captionOf(it, lang)); if (lang === 'en') console.log('--- threads\n' + captionThreads(it)); n++; continue; }
  try {
    const { out, caption } = render(it, lang);
    console.log(`${key}: ${statSync(out).size} byte`);
    if (DRY) { console.log(caption); n++; continue; }
    state.posted[key] = state.posted[key] || {};
    if (fbOk && pages[lang]) {
      const tok = await tokenDiPagina(FB, pages[lang], USER_TOKEN);
      const id = await postFb(pages[lang], tok, out, caption);
      if (it.kind === 'E') { const cv = coverOf(out); if (cv) await fbThumb(id, tok, cv); }
      state.posted[key].fb = new Date().toISOString(); state.last[lang] = state.posted[key].fb; (state.lastKind = state.lastKind || {})[lang] = it.kind || 'K'; (state.eRun = state.eRun || {})[lang] = it.kind === 'E' ? ((state.eRun[lang] || 0) + 1) : 0; save();
      console.log(`  FB ok ${id}`);
    }
    if (it.needIg) {
      const id = await postIg(out, caption, key, it.kind === 'E' ? coverOf(out) : null);
      state.posted[key].ig = new Date().toISOString(); save(); console.log(`  IG ok ${id}`);
    }
    if (it.needTh) {
      const id = await postThreads(out, captionThreads(it), key);
      state.posted[key].th = new Date().toISOString(); save(); console.log(`  Threads ok ${id}`);
    }
    n++;
  } catch (e) { failed++; console.error(`::error::${key}: ${e.message}`); }
}
if (failed) process.exit(1);
