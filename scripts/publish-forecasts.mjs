/* ===================================================================== *
 *  publish-forecasts.mjs — i post delle Previsioni, un post per evento
 * ===================================================================== *
 *
 * Testi e immagini li scrive il giro automatico del repository del codice
 * (forecast-engine/social/make-posts.mjs) in `forecast/series.json` e
 * `forecast/img/`. Qui si pubblica soltanto.
 *
 * SOLO GLI ACCOUNT DI ASTROTRADER PRO, OGNUNO NELLA SUA LINGUA. Gli account
 * ammessi sono scritti qui sotto, non nei secret: se un token cambia padrone o
 * punta a un profilo personale, il post non parte. Prima di ogni invio si chiede
 * alla rete di chi è il token e lo si confronta con l'elenco.
 *
 * L'INTERRUTTORE È IL SITO. Si pubblica solo se le Previsioni sono aperte a
 * tutti (`/api/forecasts/access` senza accesso: mode = markets_pro). Chiudere
 * la sezione ferma anche i post. Se il sito non risponde non si pubblica.
 *
 * Mai dopo l'evento: ogni voce ha `before`. Mai due volte: lo stato sta in
 * `forecast/posted.json`, una riga per voce e canale, scritta prima e dopo
 * l'invio. Se un invio resta senza risposta la riga dice `sending` e non si
 * ritenta: meglio un post in meno che uno doppio.
 *
 * Telegram non passa da qui: i canali li serve il Worker, che ha il suo token.
 * X non ha una strada gratuita e resta fuori.
 *
 *     ATP_DRY_RUN=1 node scripts/publish-forecasts.mjs            # a secco
 *     ATP_DRY_RUN=1 ATP_NOW=2026-12-28T15:10:00Z ATP_IGNORE_GATE=1 node scripts/publish-forecasts.mjs
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { DRY, REPO_DIR, annota, controlloLessicale, post, get, attendiPronto, tokenDiPagina } from './social.mjs';
import { scanText } from './dialettica-lexicon.mjs';

/** L'unico elenco degli account su cui può uscire una previsione. */
export const ACCOUNTS = {
  facebook: {
    en: '1259161500606920', es: '1405209026016879', pt: '1416249761576931', fr: '1599012469956712', ru: '1514407881756278',
    it: '1411735738698003', zh: '1593513123834623', ja: '1426414307232512', hi: '1538186069376341',
  },
  instagram: { en: /^astrotrader/i },
  threads: { en: /^astrotrader/i },
  linkedin: { en: 'pagina AstroTrader Pro, dallo scenario Make' },
};
const FB = 'https://graph.facebook.com/v21.0', IG = 'https://graph.instagram.com/v21.0', TH = 'https://graph.threads.net/v1.0';
const GATE = 'https://astrotraderpro.astrotraderproapp.workers.dev/api/forecasts/access';
const DIR = join(REPO_DIR, 'forecast'), STATE = join(DIR, 'posted.json');
const NOW = process.env.ATP_NOW ? Date.parse(process.env.ATP_NOW) : Date.now();
const REF = process.env.ATP_IMG_REF || 'main', REPO = process.env.GH_REPO || 'AlblanzA/astrotrader-public';
const env = (k) => process.env[k] || '';
const read = (p, d) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : d);

/** Le voci da pubblicare adesso: mature, non ancora superate dall'evento. */
export const due = (posts, now) => posts.filter((p) => Date.parse(p.at) <= now && now < Date.parse(p.before)).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));

/** Regole che il testo deve rispettare anche qui, qualunque cosa sia successo prima. */
export function checkText(text, lang, entry) {
  const t = entry.langs[lang], bad = lang === 'en' ? controlloLessicale(text, entry.id) : scanText(text).map((h) => h.word);
  if (bad.length) throw new Error('lessico: ' + bad.join(' · '));
  if (!t.flag || !text.startsWith(t.flag)) throw new Error('manca la bandiera');
  if (!t.note || !text.includes(t.note)) throw new Error('manca la frase sulla registrazione');
}

export function assertPage(lang, page) {
  if (!page || ACCOUNTS.facebook[lang] !== String(page)) throw new Error(`la Pagina ${page || '(nessuna)'} non è quella di AstroTrader Pro in ${lang}: non si pubblica`);
}

/** Di chi è il token, chiesto alla rete. Vale anche a secco: la prova dice se gli account sono quelli giusti. */
async function owner(base, fields, token) {
  const j = await fetch(`${base}/me?fields=${fields}&access_token=${encodeURIComponent(token)}`).then((r) => r.json());
  if (!j || j.error) throw new Error(`identità non verificata: ${(j && j.error && j.error.message) || 'nessuna risposta'}`);
  return j;
}
/** La Pagina con cui il token parla dev'essere proprio quella della lingua, mai la persona che la gestisce. */
export function assertOwner(channel, lang, me) {
  const ok = channel === 'facebook' ? String(me.id) === ACCOUNTS.facebook[lang] && /astro ?trader/i.test(me.name || '') : ACCOUNTS[channel][lang].test(me.username || '');
  if (!ok) throw new Error(`l'account ${channel} «${me.name || me.username || me.id}» non è quello di AstroTrader Pro in ${lang}: non si pubblica`);
  console.log(`  ${channel} ${lang}: account verificato, ${me.name || '@' + me.username}`);
}

async function facebook(entry, lang, image) {
  const page = ACCOUNTS.facebook[lang], text = entry.langs[lang].long;
  assertPage(lang, page);
  checkText(text, lang, entry);
  const token = env('FB_PAGE_TOKEN') && (await tokenDiPagina(FB, page, env('FB_PAGE_TOKEN')));
  if (token) assertOwner('facebook', lang, await owner(FB, 'id,name', token));
  if (DRY) { await post(FB, `/${page}/photos`, { url: image, message: text }); return 'a secco'; }
  if (!token) return null;
  return async () => { const j = await post(FB, `/${page}/photos`, { url: image, message: text, access_token: token }); return j.post_id || j.id; };
}

async function instagram(entry, lang, image) {
  const text = entry.langs[lang].instagram, user = env('IG_USER_ID'), token = env('IG_ACCESS_TOKEN');
  checkText(text, lang, entry);
  if (token) assertOwner('instagram', lang, await owner(IG, 'username', token));
  if (DRY) { await post(IG, `/${user || 'ig'}/media`, { image_url: image, caption: text }); return 'a secco'; }
  if (!user || !token) return null;
  const c = await post(IG, `/${user}/media`, { image_url: image, caption: text, access_token: token });
  await attendiPronto(IG, token, c.id, 'immagine');
  return async () => (await post(IG, `/${user}/media_publish`, { creation_id: c.id, access_token: token })).id;
}

async function threads(entry, lang, image) {
  const text = entry.langs[lang].threads, user = env('THREADS_USER_ID') || 'me', token = env('THREADS_ACCESS_TOKEN');
  checkText(text, lang, entry);
  if (token) assertOwner('threads', lang, await owner(TH, 'username', token));
  if (DRY) { await post(TH, `/${user}/threads`, { media_type: 'IMAGE', image_url: image, text, topic_tag: 'Astrology' }); return 'a secco'; }
  if (!token) return null;
  const c = await post(TH, `/${user}/threads`, { media_type: 'IMAGE', image_url: image, text, topic_tag: 'Astrology', access_token: token });
  for (let i = 0; ; i++) {
    const j = await get(TH, `/${c.id}?fields=status,error_message&access_token=${encodeURIComponent(token)}`);
    if (j.status === 'FINISHED') break;
    if (j.status === 'ERROR' || j.status === 'EXPIRED' || i >= 30) throw new Error(`contenitore Threads: ${j.status} ${j.error_message || ''}`);
    await new Promise((r) => setTimeout(r, 4000));
  }
  return async () => (await post(TH, `/${user}/threads_publish`, { creation_id: c.id, access_token: token })).id;
}

async function linkedin(entry, lang, image) {
  const t = entry.langs[lang], hook = env('MAKE_LI_SERIES_WEBHOOK');
  checkText(t.long, lang, entry);
  if (DRY) { console.log(`        Make → LinkedIn: ${t.title}`); return 'a secco'; }
  if (!hook) return null;
  return async () => {
    const r = await fetch(hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: entry.id, image, title: t.title, text: t.long, alt: t.alt }) });
    if (!r.ok) throw new Error(`webhook Make → ${r.status}`);
    return 'make';
  };
}

const CHANNELS = [...Object.keys(ACCOUNTS.facebook).map((lang) => ['facebook', lang, facebook]), ['instagram', 'en', instagram], ['threads', 'en', threads], ['linkedin', 'en', linkedin]];

async function open() {
  if (DRY && env('ATP_IGNORE_GATE') === '1') return true;
  try { const r = await fetch(GATE + '?t=' + Date.now(), { cache: 'no-store' }), j = await r.json(); return r.ok && j.visible === true && j.mode === 'markets_pro'; } catch { return false; }
}

async function main() {
  const posts = read(join(DIR, 'series.json'), { posts: [] }).posts, state = read(STATE, {}), save = () => { if (!DRY) writeFileSync(STATE, JSON.stringify(state, null, 1) + '\n'); };
  const todo = due(posts, NOW).filter((p) => CHANNELS.some(([c, l]) => { const s = state[`${p.id}|${c}|${l}`]; return !s || (s.error && (s.tries || 0) < 3); }));
  if (!todo.length) { const next = posts.filter((p) => Date.parse(p.at) > NOW)[0]; console.log(`Nessuna previsione da pubblicare. Prossima: ${next ? next.id + ' alle ' + next.at : 'nessuna'}`); return; }
  if (!(await open())) { console.log('Previsioni chiuse al pubblico, o sito che non risponde: non si pubblica.'); return; }
  const entry = todo[0], errors = [];
  console.log(`${entry.id} · ${entry.nation}`);
  for (const [channel, lang, send] of CHANNELS) {
    const key = `${entry.id}|${channel}|${lang}`, was = state[key];
    if (was && !(was.error && (was.tries || 0) < 3)) continue;
    if (!entry.langs[lang]) { errors.push(`${channel} ${lang}: testo mancante`); continue; }
    const image = `https://raw.githubusercontent.com/${REPO}/${REF}/forecast/${entry.langs[lang].image}`, tries = ((was && was.tries) || 0) + 1;
    let sending = false;
    try {
      const go = await send(entry, lang, image);
      if (go === null) { console.log(`  ${channel} ${lang}: credenziali assenti, saltato`); continue; }
      if (typeof go !== 'function') { console.log(`  ${channel} ${lang}: ${go}`); continue; }
      state[key] = { sending: new Date().toISOString() }; save(); sending = true;
      state[key] = { post: await go(), at: new Date().toISOString() }; save();
      console.log(`  ${channel} ${lang}: pubblicato ${state[key].post}`);
    } catch (e) {
      const m = String((e && e.message) || e).replace(/access_token=[^&\s"]+/g, 'access_token=…').slice(0, 300);
      // Una risposta d'errore della rete dice che il post NON è uscito: si ritenta. Senza risposta non si sa: ci si ferma.
      if (!sending || /ha risposto|→ \d{3}/.test(m)) state[key] = { error: m, tries, at: new Date().toISOString() };
      save(); errors.push(`${channel} ${lang}: ${m}`);
    }
  }
  if (errors.length) { for (const e of errors) annota('Previsioni, ' + e); process.exitCode = 1; }
}

if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('publish-forecasts.mjs')) main().catch((e) => { annota('Previsioni: ' + String((e && e.message) || e)); process.exit(1); });
