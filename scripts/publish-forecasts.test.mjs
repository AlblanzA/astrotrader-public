/* Prove del pubblicatore delle Previsioni: node scripts/publish-forecasts.test.mjs (nessuna chiamata alle reti). */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ACCOUNTS, assertOwner, assertPage, checkText, due } from './publish-forecasts.mjs';
import { post } from './social.mjs';

// Gli account: solo le Pagine di AstroTrader Pro, ognuna nella sua lingua.
const pages = JSON.parse(readFileSync(new URL('../fb/pages.json', import.meta.url), 'utf8'));
for (const [lang, id] of Object.entries(pages)) assert.equal(ACCOUNTS.facebook[lang], id, `Pagina ${lang}`);

// Facebook non legge l'immagine: due ripetizioni, poi l'errore. Un altro rifiuto non si ripete.
{
  const real = [globalThis.fetch, globalThis.setTimeout, console.log]; let calls = 0;
  const answer = (list) => async () => { const [ok, body] = list[Math.min(calls++, list.length - 1)]; return { ok, status: ok ? 200 : 400, json: async () => body }; };
  const image = [false, { error: { code: 324, error_subcode: 2069019, is_transient: true } }], done = [true, { post_id: '1_2' }];
  globalThis.setTimeout = (f) => { f(); return 0; }; console.log = () => {};
  try {
    globalThis.fetch = answer([image, done]); assert.equal((await post('https://x', '/photos', {})).post_id, '1_2'); assert.equal(calls, 2);
    calls = 0; globalThis.fetch = answer([image]); await assert.rejects(post('https://x', '/photos', {}), /ha risposto 400/); assert.equal(calls, 3);
    calls = 0; globalThis.fetch = answer([[false, { error: { code: 190 } }]]); await assert.rejects(post('https://x', '/photos', {}), /ha risposto 400/); assert.equal(calls, 1);
  } finally { [globalThis.fetch, globalThis.setTimeout, console.log] = real; }
}
assert.equal(new Set(Object.values(ACCOUNTS.facebook)).size, 9);
assert.doesNotThrow(() => assertPage('it', pages.it));
assert.throws(() => assertPage('it', pages.es), /non è quella di AstroTrader Pro in it/, 'la Pagina di un’altra lingua');
assert.throws(() => assertPage('it', '100000000000001')); assert.throws(() => assertPage('de', pages.it)); assert.throws(() => assertPage('en', undefined));
assert.doesNotThrow(() => assertOwner('facebook', 'it', { id: pages.it, name: 'AstroTrader Pro Italia' }));
assert.throws(() => assertOwner('facebook', 'it', { id: '100000000000001', name: 'Un profilo personale' }), /non si pubblica/);
assert.throws(() => assertOwner('facebook', 'it', { id: pages.it, name: 'Un profilo personale' }), /non si pubblica/);
assert.throws(() => assertOwner('facebook', 'it', { id: '100000000000001', name: 'AstroTrader Pro' }), /non si pubblica/);
assert.throws(() => assertOwner('instagram', 'en', { username: 'un.profilo' })); assert.throws(() => assertOwner('threads', 'en', {}));
assert.doesNotThrow(() => assertOwner('threads', 'en', { username: 'astrotraderproapp' }));

// Il tempo: mai prima dell'ora scritta, mai dopo l'evento.
const p = { id: 'a', at: '2026-12-28T15:00:00Z', before: '2026-12-30T23:47:00Z' }, at = (s) => due([p], Date.parse(s)).length;
assert.deepEqual([at('2026-12-28T14:59:00Z'), at('2026-12-28T15:00:00Z'), at('2026-12-30T23:46:00Z'), at('2026-12-30T23:47:00Z')], [0, 1, 1, 0]);

// Il testo: bandiera, frase sulla registrazione, lessico.
const entry = { id: 'x', langs: { en: { flag: '🇲🇳', note: 'Registered before.' }, it: { flag: '🇲🇳', note: 'Registrata prima.' } } };
assert.doesNotThrow(() => checkText('🇲🇳 Mongolia. Registered before.', 'en', entry));
assert.throws(() => checkText('Mongolia. Registered before.', 'en', entry), /bandiera/);
assert.throws(() => checkText('🇲🇳 Mongolia.', 'en', entry), /registrazione/);
assert.throws(() => checkText('🇲🇳 Buy now. Registered before.', 'en', entry), /lessico/);
assert.throws(() => checkText('🇲🇳 Cielo rialzista. Registrata prima.', 'it', entry), /lessico/);

// Quello che è pronto davvero.
const file = new URL('../forecast/series.json', import.meta.url);
let n = 0;
if (existsSync(file)) for (const e of JSON.parse(readFileSync(file, 'utf8')).posts) for (const [lang, t] of Object.entries(e.langs || {})) {
  assert.ok(Date.parse(e.at) < Date.parse(e.before), e.id);
  for (const [k, max] of [['long', 3000], ['telegram', 1024], ['instagram', 2200], ['threads', 500]]) if (t[k]) { checkText(t[k], lang, e); assert.ok(t[k].length <= max, `${e.id} ${lang} ${k}: ${t[k].length}`); n++; }
  assert.ok(existsSync(new URL('../forecast/' + t.image, import.meta.url)), t.image);
}
console.log(`publish-forecasts: account, tempi e testi a posto (${n} testi pronti controllati)`);
