/* ===================================================================== *
 *  social.mjs — il carosello e le storie: manifesto, URL pubblici,
 *               prova a secco, controllo lessicale, fallimento rumoroso
 * ===================================================================== *
 *
 * ══ IL PROBLEMA CHE QUESTO FILE RISOLVE ═══════════════════════════════
 *
 * Fino a ieri il flusso pubblicava UNA immagine: `ig/card-feed.png` per il
 * feed e `ig/card-story.png` per una storia. Adesso il contenuto quotidiano
 * sono SEI schede 1080×1350 (carosello) e SEI storie 1080×1920, disegnate da
 * `frontend/scripts/qa-carosello.mjs` con i testi composti da
 * `web-astrotraderpro/cfworker/src/atp_signposts.js`.
 *
 * Instagram e Facebook non accettano l'immagine come byte: vogliono un URL
 * pubblicamente raggiungibile che i loro server scaricano da soli. Il flusso
 * esistente risolveva la cosa nel modo più semplice che ci sia — il workflow
 * COMMITTA le card nel repository pubblico e poi le indirizza via
 * `raw.githubusercontent.com` — e qui si riusa quel meccanismo tale e quale,
 * perché funziona, non costa niente e non aggiunge un servizio da mantenere.
 *
 * L'unica aggiunta è che l'URL viene appuntato alla SHA del commit appena
 * fatto (`IMG_REF`), non a `main`: se qualcuno spinge un altro commit mentre
 * Meta sta scaricando, con `main` scaricherebbe l'immagine sbagliata. Il flusso
 * attuale lo faceva già; qui vale per tutte e dodici le immagini.
 *
 * ══ IL MANIFESTO ══════════════════════════════════════════════════════
 *
 * `ig/social.json` è il contratto fra chi disegna e chi pubblica:
 *
 *     {
 *       "date": "2026-09-03",
 *       "caption": "…",          // Instagram: il link non è cliccabile
 *       "captionLink": "…",      // Facebook: il link è cliccabile
 *       "carousel": ["carousel/01-copertina.png", …],   // sei, in ordine
 *       "stories":  ["stories/01-copertina.png",  …],   // sei, in ordine
 *       "generated": "…"
 *     }
 *
 * Lo scrive `stage-social.mjs`. Lo legge chi pubblica. Nessuno dei due sa come
 * l'altro è fatto dentro.
 *
 * ══ PERCHÉ FALLISCE RUMOROSAMENTE ═════════════════════════════════════
 *
 * C'è un precedente: uno script usciva con codice 0 anche quando la
 * pubblicazione non era avvenuta, e il guasto è rimasto invisibile per
 * settimane. Qui NIENTE viene ingoiato:
 *
 *  - il manifesto deve esistere, avere la data di OGGI (UTC) e sei file per
 *    formato, tutti presenti su disco e non vuoti;
 *  - la didascalia passa il controllo lessicale prima di partire;
 *  - ogni errore stampa un'annotazione `::error::`, che GitHub Actions mostra
 *    in rosso in cima al run, e termina il processo con codice diverso da 0.
 *
 * ══ LA PROVA A SECCO ══════════════════════════════════════════════════
 *
 * `ATP_DRY_RUN=1` (o `--dry-run`) percorre TUTTO il ragionamento — manifesto,
 * URL, controllo lessicale, sequenza esatta delle chiamate — e stampa le
 * richieste che verrebbero fatte, senza toccare la rete. Il token non compare
 * mai nella stampa. È il modo di guardare cosa succederebbe senza che succeda.
 */
import { readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { scanText } from './dialettica-lexicon.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO_DIR = join(HERE, '..');

/** Numero di schede del carosello. Sei è la rubrica: copertina, quattro
 *  elementi, invito. */
export const CARDS = 1; // dal 26/12/2026 il cielo del giorno è una sola pagina (copertina)

/**
 * Limiti VERIFICATI dell'API di Instagram, scritti qui perché chi legge il
 * codice non debba andarseli a cercare:
 *
 *  - un carosello accetta al massimo 10 elementi;
 *  - un account può pubblicare 50 volte ogni 24 ore;
 *  - un carosello, per quel conteggio, vale UNA pubblicazione sola — non sei.
 *
 * Quindi la giornata costa 1 (carosello) + 6 (storie) = 7 pubblicazioni su 50.
 */
export const IG_MAX_CAROUSEL = 20; // 7/10/2026: contenitore di 13 schede accettato (IG Carousel Test); l'app ne ammette 20
export const IG_DAILY_QUOTA = 50;

export const DRY =
  process.env.ATP_DRY_RUN === '1' || process.argv.includes('--dry-run');

/* ------------------------------------------------------------------ *
 *  Fallimento rumoroso
 * ------------------------------------------------------------------ */

/**
 * `::error::` non è decorazione: è l'annotazione che GitHub Actions mostra in
 * rosso in cima al run e nella mail di notifica. Senza, un guasto resta una
 * riga in mezzo a duecento righe di log.
 */
export function annota(msg) {
  console.error(`::error::${msg}`);
}

export function muori(msg) {
  annota(msg);
  process.exit(1);
}

/* ------------------------------------------------------------------ *
 *  Il manifesto
 * ------------------------------------------------------------------ */

export function oggiISO() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Legge e VALIDA `ig/social.json`.
 *
 * La data DEVE essere quella di oggi, altrimenti il canale ripubblicherebbe in
 * silenzio il cielo di ieri — precisamente il tipo di guasto che non si vede.
 * Il controllo vale anche a secco: se la prova a secco chiudesse un occhio, il
 * passo di verifica del workflow direbbe «tutto bene» sulle immagini vecchie.
 * Per provare a mano un giorno diverso si passa `ATP_ALLOW_STALE=1`, che è una
 * decisione esplicita di chi digita, non un effetto collaterale.
 */
export function leggiManifesto(opts = {}) {
  const file = join(REPO_DIR, 'ig', 'social.json');
  if (!existsSync(file)) {
    muori(
      `manifesto assente: ${file}. Le sei schede e le sei storie vanno preparate ` +
      'prima della pubblicazione (npm run social-giorno, poi scripts/stage-social.mjs).',
    );
  }
  let m;
  try {
    m = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    muori(`manifesto illeggibile: ${String(e)}`);
  }

  const problemi = [];
  const atteso = opts.date || oggiISO();
  if (!opts.allowStale && m.date !== atteso) {
    problemi.push(
      `il manifesto porta la data ${m.date || '(assente)'} ma oggi è ${atteso}: ` +
      'le immagini non sono state rigenerate.',
    );
  }
  if (!m.caption || !String(m.caption).trim()) problemi.push('didascalia assente');
  if (!m.captionLink || !String(m.captionLink).trim()) {
    problemi.push('didascalia con link assente (serve a Facebook)');
  }

  for (const [campo, atteseN] of [['carousel', CARDS], ['stories', CARDS]]) {
    const lista = m[campo];
    if (!Array.isArray(lista) || lista.length !== atteseN) {
      problemi.push(`${campo}: attese ${atteseN} immagini, trovate ${(lista || []).length}`);
      continue;
    }
    if (campo === 'carousel' && lista.length > IG_MAX_CAROUSEL) {
      problemi.push(`carousel: ${lista.length} schede, il massimo di Instagram è ${IG_MAX_CAROUSEL}`);
    }
    lista.forEach((rel, i) => {
      const p = join(REPO_DIR, 'ig', rel);
      if (!existsSync(p)) { problemi.push(`${campo}[${i}]: file assente ${rel}`); return; }
      const s = statSync(p);
      // Un PNG 1080×1350 sta sulle centinaia di kB: sotto i 10 kB non è
      // un'immagine, è un file troncato che Meta rifiuterebbe con un errore
      // molto meno chiaro di questo.
      if (s.size < 10 * 1024) problemi.push(`${campo}[${i}]: ${rel} pesa ${s.size} byte, troppo poco`);
    });
  }

  if (problemi.length) {
    for (const p of problemi) annota(`manifesto: ${p}`);
    process.exit(1);
  }
  return m;
}

/* ------------------------------------------------------------------ *
 *  Gli URL pubblici
 * ------------------------------------------------------------------ */

/**
 * Lo stesso meccanismo del flusso esistente: il workflow committa le immagini
 * nel repository PUBBLICO e `raw.githubusercontent.com` le serve. Appuntate
 * alla SHA del commit, non a `main`.
 */
export function baseRaw() {
  const repo = process.env.GH_REPO || 'AlblanzA/astrotrader-public';
  const ref = process.env.IMG_REF || 'main';
  if (ref === 'main') {
    console.warn(
      '::warning::IMG_REF non impostato: gli URL puntano a «main» e non alla SHA ' +
      'del commit. Se arriva un altro commit durante il download, Meta scarica ' +
      "l'immagine sbagliata.",
    );
  }
  return `https://raw.githubusercontent.com/${repo}/${ref}/ig`;
}

export function urlDi(rel) {
  return `${baseRaw()}/${String(rel).split('\\').join('/')}`;
}

/* ------------------------------------------------------------------ *
 *  Controllo lessicale, prima di partire
 * ------------------------------------------------------------------ */

/**
 * Le stesse parole di `atp_signposts.js` (`ATP_SP_BANNED`), ricopiate qui
 * perché questo script gira nel repository PUBBLICO, dove `atp_signposts.js`
 * non c'è. La duplicazione è voluta e va tenuta allineata a mano: meglio due
 * elenchi uguali che un canale senza controllo.
 *
 * In più, `scanText`: il lessico operativo in 13 lingue, lo stesso elenco che
 * ferma la build dell'app (dialettica-lexicon.mjs è una copia generata).
 *
 * L'avvertenza legale contiene di proposito le parole proibite («not a trading
 * signal»): è esentata per confronto esatto, non per parole chiave, così se
 * qualcuno la riscrive il controllo torna ad applicarsi.
 */
const VIETATE = [
  'segnal', 'ticker', 'bullish', 'bearish', 'rialzo', 'ribasso', 'compra', 'vendi',
  'mercat', 'trading', 'trade', 'signal', 'market', 'buy', 'sell', 'stock', 'stocks',
  'shares', 'crypto', 'bitcoin', 'forex', 'portfolio', 'profit', 'invest', 'trader',
  'bull', 'bear', 'rally', 'breakout', 'entry point', 'take profit', 'stop loss',
  'up trend', 'downtrend', 'uptrend', 'go long', 'go short', 'risk-on', 'risk off',
];
const AVVERTENZA =
  'Educational content on classical financial-astrology cycles. ' +
  'Not financial advice, not a recommendation, not a trading signal. ' +
  'Astrology\u2019s predictive value is not scientifically proven.';

export function controlloLessicale(testo, etichetta) {
  const re = new RegExp(`\\b(${VIETATE.join('|')})\\b`, 'i');
  const problemi = [];
  for (const riga of String(testo).split('\n')) {
    if (riga.indexOf(AVVERTENZA) >= 0) continue;
    const m = riga.match(re);
    if (m) problemi.push(`${etichetta}: parola vietata «${m[0]}» in «${riga.slice(0, 70)}»`);
    else for (const h of scanText(riga)) problemi.push(`${etichetta}: «${h.word}» (${h.why}) in «${riga.slice(0, 70)}»`);
  }
  const noi = String(testo).match(/\b(we|we\u2019re|we're|our|ours|us)\b/i);
  if (noi) problemi.push(`${etichetta}: prima persona plurale «${noi[0]}»`);
  return problemi;
}

/** Ferma tutto se la didascalia non è pubblicabile. */
export function esigiLessico(testo, etichetta) {
  const p = controlloLessicale(testo, etichetta);
  if (p.length) {
    for (const x of p) annota(x);
    process.exit(1);
  }
  console.log(`  lessico ${etichetta}: ok (${String(testo).length} caratteri)`);
}

/* ------------------------------------------------------------------ *
 *  Le chiamate
 * ------------------------------------------------------------------ */

/** Il token non deve mai finire nel log di un run pubblico. */
function nascondi(corpo) {
  const c = { ...corpo };
  for (const k of ['access_token', 'ig_access_token', 'token']) {
    if (k in c) c[k] = '«token»';
  }
  return c;
}

let contatore = 0;

/**
 * Una chiamata POST all'API Graph.
 *
 * A secco stampa metodo, URL e corpo (token nascosto) e restituisce un id
 * finto, così la sequenza successiva si può percorrere tutta: è l'unico modo
 * di vedere che il carosello viene costruito con i sei figli giusti senza
 * pubblicare niente.
 */
export async function post(base, path, corpo) {
  contatore += 1;
  const etichetta = `[${String(contatore).padStart(2, '0')}] POST ${base}${path}`;
  if (DRY) {
    console.log(etichetta);
    for (const [k, v] of Object.entries(nascondi(corpo))) {
      const s = String(v);
      console.log(`        ${k} = ${s.length > 160 ? s.slice(0, 160) + '…' : s}`);
    }
    return { id: `DRY-${contatore}`, __dry: true };
  }
  console.log(etichetta);
  const fd = new URLSearchParams(corpo);
  // 4/11/2026: Instagram a volte non riesce a scaricare un'immagine da
  // raw.githubusercontent.com (errore 9004 / sottocodice 2207052, a caso su
  // una delle 14 immagini) pur essendo il file corretto. Si riprova con pausa
  // crescente prima di arrendersi: l'errore è del download, non del file.
  // 28/12/2026: lo stesso su Facebook (codice 324 / sottocodice 2069019, «is_transient»):
  // il post non è nato, quindi riprovare non fa doppioni. Due volte sole, le Pagine sono nove.
  const PAUSE = [8000, 20000, 45000, 90000];
  for (let tentativo = 0; ; tentativo += 1) {
    const r = await fetch(base + path, { method: 'POST', body: fd });
    let j = {};
    try { j = await r.json(); } catch (_) { /* corpo non JSON: sotto diventa errore */ }
    if (!r.ok || (j && j.error)) {
      const e = (j && j.error) || {};
      const download = e.code === 9004 || e.error_subcode === 2207052 || e.error_subcode === 2207003;
      const facebook = e.code === 324 && e.error_subcode === 2069019;
      if ((download && tentativo < PAUSE.length) || (facebook && tentativo < 2)) {
        console.log(`        download immagine fallito, riprovo tra ${PAUSE[tentativo] / 1000}s (tentativo ${tentativo + 2})`);
        await new Promise((res) => setTimeout(res, PAUSE[tentativo]));
        continue;
      }
      throw new Error(
        `${path} ha risposto ${r.status}: ${JSON.stringify((j && j.error) || j || {})}`,
      );
    }
    return j;
  }
}

export async function get(base, path) {
  contatore += 1;
  const etichetta = `[${String(contatore).padStart(2, '0')}] GET  ${base}${path.replace(/access_token=[^&]*/, 'access_token=«token»')}`;
  if (DRY) { console.log(etichetta); return { __dry: true }; }
  console.log(etichetta);
  const r = await fetch(base + path);
  let j = {};
  try { j = await r.json(); } catch (_) { /* idem */ }
  if (!r.ok || (j && j.error)) {
    throw new Error(`${path} ha risposto ${r.status}: ${JSON.stringify((j && j.error) || j || {})}`);
  }
  return j;
}

/**
 * Attende che un contenitore sia pronto.
 *
 * Meta scarica l'immagine dall'URL e la elabora: pubblicare prima che sia
 * FINISHED fallisce. Venti tentativi da tre secondi sono un minuto, che per un
 * PNG da qualche centinaio di kB è abbondante. Uno stato ERROR è definitivo e
 * va sollevato subito con il motivo che Meta restituisce, non con un generico
 * «container ERROR» che poi costringe a indovinare.
 */
export async function attendiPronto(base, token, id, cosa) {
  if (DRY) { console.log(`        (a secco: nessuna attesa per ${cosa})`); return; }
  for (let i = 0; i < 20; i++) {
    const j = await get(
      base,
      `/${id}?fields=status_code,status&access_token=${encodeURIComponent(token)}`,
    );
    if (j.status_code === 'FINISHED') return;
    if (j.status_code === 'ERROR' || j.status_code === 'EXPIRED') {
      throw new Error(`${cosa}: contenitore ${id} in stato ${j.status_code} — ${j.status || 'nessun dettaglio'}`);
    }
    await new Promise((s) => setTimeout(s, 3000));
  }
  throw new Error(`${cosa}: contenitore ${id} non pronto dopo 60 secondi`);
}

/**
 * Le pubblicazioni rimaste nelle 24 ore.
 *
 * Il conteggio di Instagram è per PUBBLICAZIONE, non per immagine: il carosello
 * ne vale una sola. Se la quota non basta ci si ferma PRIMA di cominciare,
 * perché un carosello pubblicato e sei storie rifiutate a metà sono peggio di
 * niente pubblicato.
 */
export async function quotaResidua(base, user, token) {
  if (DRY) { console.log('        (a secco: quota non interrogata)'); return null; }
  try {
    const j = await get(
      base,
      `/${user}/content_publishing_limit?fields=quota_usage,config&access_token=${encodeURIComponent(token)}`,
    );
    const d = (j.data && j.data[0]) || {};
    const usate = Number(d.quota_usage || 0);
    const tetto = Number((d.config && d.config.quota_total) || IG_DAILY_QUOTA);
    console.log(`  quota Instagram: ${usate}/${tetto} nelle ultime 24 ore`);
    return tetto - usate;
  } catch (e) {
    // Non si blocca la giornata perché un campo diagnostico non risponde, ma
    // l'avviso resta visibile nel run.
    console.warn(`::warning::quota non interrogabile (${String(e)}): si procede.`);
    return null;
  }
}

/**
 * Facebook: il secret FB_PAGE_TOKEN può contenere il token UTENTE (esteso) invece
 * di quello di pagina. Per pubblicare come pagina serve il token di pagina: lo si
 * ricava qui a ogni giro con GET /{page}?fields=access_token. Se il token è già
 * di pagina, la risposta non ha `access_token` e si usa quello com'è.
 * Il token non viene mai stampato.
 */
export async function tokenDiPagina(graph, page, token) {
  try {
    const r = await fetch(`${graph}/${page}?fields=access_token&access_token=${encodeURIComponent(token)}`);
    const j = await r.json();
    if (j && j.access_token) {
      console.log(`::add-mask::${j.access_token}`);
      console.log('  token di pagina ricavato dal token utente');
      return j.access_token;
    }
    if (j && j.error) console.log(`  token di pagina non ricavato (${j.error.message}): uso il secret così com'è`);
  } catch (e) {
    console.log(`  token di pagina non ricavato (${String(e)}): uso il secret così com'è`);
  }
  return token;
}

// 9/10/2026, richiesta dell'utente: su Facebook NON va la riga «Contenuto
// educativo. Non è consulenza finanziaria.» in nessuna lingua (le serie sono
// tema natale, la riga stona). Su Instagram resta com'è.
export function senzaAvvertenza(testo) {
  return String(testo)
    .split('\n')
    .filter((l) => !AVVERTENZE_FB.some((a) => l.trim() === a) && !AVVERTENZA_RE.test(l))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
const AVVERTENZE_FB = [
  'Educational content. Not financial advice.',
  'Contenido educativo. No es asesoramiento financiero.',
  'Contenu éducatif. Pas un conseil financier.',
  'शैक्षिक सामग्री। वित्तीय सलाह नहीं।',
  'Contenuto educativo. Non è consulenza finanziaria.',
  '教育目的のコンテンツです。投資助言ではありません。',
  'Conteúdo educativo. Não é aconselhamento financeiro.',
  'Образовательный контент. Не является финансовой рекомендацией.',
  '教育内容，不构成财务建议。',
];
const AVVERTENZA_RE = /not financial advice|consulenza finanziaria|asesoramiento financiero|conseil financier|aconselhamento financeiro|финансовой рекомендацией|投資助言|财务建议|वित्तीय सलाह/i;
