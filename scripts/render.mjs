/* Feed per Make (Facebook + LinkedIn): testo e copertina del carosello del giorno.
   La vecchia card con le letture di mercato non si genera più (25/12/2026). */
import { readFileSync, writeFileSync, copyFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { scanText } from './dialettica-lexicon.mjs';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');

const RAW = 'https://raw.githubusercontent.com/AlblanzA/astrotrader-public/main/ig';

/* FEED PER MAKE (Facebook + LinkedIn quotidiani) — dal 30/9/2026 NON usa più
 * una card con i mercati: su Facebook e LinkedIn
 * valgono le stesse regole di Instagram, zero indicazioni di mercato. Il feed
 * porta quindi il testo del carosello del giorno (ig/social.json, captionLink)
 * e la sua copertina. 
 * Se social.json manca, il feed non si scrive: meglio nessun post che un post
 * fuori regola (la prova a secco successiva ferma comunque il workflow). */
const social = JSON.parse(readFileSync(join(repo, 'ig/social.json'), 'utf8'));
const VIETATE = /\b(BULL|BEAR|Favored|risk-on|risk-off|buy|sell)\b/i;
const fuoriRegola = (l) => VIETATE.test(l) || scanText(l).length > 0;
for (const t of [social.caption, social.captionLink]) {
  const riga = String(t || '').split('\n').find((l) => !l.includes('Not financial advice') && fuoriRegola(l));
  if (!t || riga) { console.error(`::error::feed Make: testo mancante o fuori regola («${(riga || '').slice(0, 60)}»)`); process.exit(1); }
}
// LINKEDIN — post appositi: nei giorni in cui cambia la configurazione del
// cielo, al posto del testo del carosello va lo «studio» (generatore
// frontend/scripts/linkedin-studio.mjs nel repo privato, testi precalcolati in
// li/studio.json, una voce solo quando il titolo cambia). Make pubblica
// `captionLink` su LinkedIn e `caption` su Facebook: Facebook non cambia.
let linkedinText = social.captionLink;
try {
  const studio = JSON.parse(readFileSync(join(repo, 'li/studio.json'), 'utf8'));
  const v = studio[social.date];
  if (v && v.text && !v.text.split('\n').some((l) => !l.includes('Not financial advice') && fuoriRegola(l))) {
    linkedinText = v.text;
    console.log(`LinkedIn: studio del giorno (${v.headline})`);
  } else console.log('LinkedIn: nessuno studio per oggi, testo del carosello');
} catch (_) { console.log('LinkedIn: li/studio.json assente, testo del carosello'); }
writeFileSync(join(repo,'ig/caption.txt'), social.caption, 'utf8');
console.log('wrote ig/caption.txt');
writeFileSync(join(repo,'ig/feed.json'), JSON.stringify({
  date: social.date || '',
  image: RAW + '/' + social.carousel[0],
  story: RAW + '/' + social.stories[0],
  caption: social.caption,
  captionLink: linkedinText,
  updated: new Date().toISOString()
}, null, 2), 'utf8');
console.log('wrote ig/feed.json (testo e copertina del carosello, niente mercati)');
copyFileSync(join(repo, 'ig', social.carousel[0]), join(repo, 'ig/card-feed.png'));
copyFileSync(join(repo, 'ig', social.stories[0]), join(repo, 'ig/card-story.png'));
console.log('card-feed.png / card-story.png = copertina del carosello (immagine fissa letta da Make)');
