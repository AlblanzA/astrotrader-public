// Cancella dalle Pagine FB i reel "Giove in casa 1..6" pubblicati con la versione tagliata su iPhone 12 e li rimette in coda.
// ATP_DELETE=1 per cancellare davvero; altrimenti elenca soltanto.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tokenDiPagina } from './social.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..');
const FB = 'https://graph.facebook.com/v21.0', REAL = process.env.ATP_DELETE === '1';
const I = JSON.parse(readFileSync(join(HERE, 'reel', 'i18n.json'), 'utf8'));
const pages = { ...JSON.parse(readFileSync(join(ROOT, 'fb', 'pages.json'), 'utf8')), en: process.env.FB_PAGE_ID };
const stPath = join(ROOT, 'reel', 'state.json'), state = JSON.parse(readFileSync(stPath, 'utf8'));
const PL = process.env.ATP_PLANET || 'giove', HOUSES = (process.env.ATP_HOUSES || '1,2,3,4,5,6').split(',').map(Number);
const j = async (u, o) => { const r = await fetch(u, o); const t = await r.json(); if (t.error) throw new Error(JSON.stringify(t.error)); return t; };
let del = 0, stop = false;
for (const lang of Object.keys(I.text)) {
  const pg = pages[lang]; if (!pg) continue;
  const tok = await tokenDiPagina(FB, pg, process.env.FB_PAGE_TOKEN);
  const want = new Map();
  for (const h of HOUSES) { const s = `${I.planets[PL][lang]} — ${I.text[lang].h.replace('{N}', h)}`; want.set(s, h); want.set(s.replace(/宮/g, '宫'), h); }
  const done = new Set(), seen = new Set();
  let url = `${FB}/${pg}/video_reels?fields=id,description,created_time&limit=100&access_token=${encodeURIComponent(tok)}`;
  for (let p = 0; url && p < 5; p++) {
    const r = await j(url);
    for (const v of r.data || []) {
      const first = (v.description || '').split('\n')[0].trim();
      if (!want.has(first)) continue;
      seen.add(want.get(first));
      console.log(`${lang} casa ${want.get(first)} ${v.id} ${v.created_time}${REAL ? ' -> DELETE' : ''}`);
      if (REAL) { try { await j(`${FB}/${v.id}?access_token=${encodeURIComponent(tok)}`, { method: 'DELETE' }); del++; done.add(want.get(first)); } catch (e) { console.log('STOP', e.message); stop = true; break; } }
    }
    url = r.paging && r.paging.next; if (stop) break;
  }
  if (stop) break;                                   // limite Facebook: si riprende alla prossima esecuzione
  if (REAL) for (const h of HOUSES) {
    if (seen.has(h) && !done.has(h)) continue;      // ancora online: non rimetterlo in coda
    if (lang === 'en' && h === 5) continue;          // post manuale originale: non duplicare

    const k = `${PL}-${h}-${lang}`;
    if (state.posted[k]) { delete state.posted[k].fb; if (!Object.keys(state.posted[k]).length) delete state.posted[k]; }
  }
}
if (REAL) { writeFileSync(stPath, JSON.stringify(state, null, 1) + '\n'); console.log('cancellati', del); }
