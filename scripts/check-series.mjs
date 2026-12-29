// Controllo in sola lettura: le voci della serie mature nelle ultime 24 ore
// (escluse le ultime 2) risultano pubblicate? E gli ultimi run sono andati?
// Nessuna pubblicazione. Esce con codice 1 se trova problemi.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const NOW = process.env.ATP_NOW ? Date.parse(process.env.ATP_NOW) : Date.now();
const H = 3600e3;
const load = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const posts = load('ig/series-v2.json').posts;
const state = {
  Instagram: load('ig/series-posted.json'),
  Facebook: load('fb/series-posted.json'),
  Threads: load('threads/series-posted.json'),
};
// Stessi filtri degli script di pubblicazione.
const wants = {
  Instagram: (p) => p.lang === 'en',
  Facebook: (p) => !p.storiesOnly && !p.igOnly,
  Threads: (p) => p.lang === 'en' && !p.storiesOnly && !p.igOnly,
};
const done = (st, id) => st[id] || Object.keys(st).some((k) => k.startsWith(id + '@'));
const recent = posts.filter((p) => NOW - Date.parse(p.at) <= 26 * H && NOW - Date.parse(p.at) >= 2 * H);

const problems = [];
const lines = [];
for (const [name, st] of Object.entries(state)) {
  const due = recent.filter(wants[name]);
  const missing = due.filter((p) => !done(st, p.id)).map((p) => p.id);
  lines.push(`${name}: ${due.length - missing.length}/${due.length} pubblicate`);
  if (missing.length) problems.push(`${name}: mancano ${missing.length} voci: ${missing.join(', ')}`);
}

const th = state.Threads;
const backlog = posts.filter((p) => wants.Threads(p) && Date.parse(p.at) < NOW - 24 * H && !th[p.id]).length;
const lastDay = Object.values(th).filter((v) => NOW - Date.parse(v.at) <= 24 * H).length;
lines.push(`Threads: ${lastDay} post nelle ultime 24 ore, arretrato ${backlog}`);
if (backlog && !lastDay) problems.push('Threads: nessun post in 24 ore con arretrato da smaltire');

if (!process.env.ATP_SKIP_RUNS) {
  for (const [wf, n] of [['ig-series.yml', 5], ['ig-daily.yml', 5], ['threads-refresh.yml', 1]]) {
    const runs = JSON.parse(execFileSync('gh', ['run', 'list', '--workflow', wf, '--status', 'completed',
      '--limit', String(n), '--json', 'conclusion,createdAt,url'], { encoding: 'utf8' }));
    const bad = runs.filter((r) => r.conclusion === 'failure');
    lines.push(`${wf}: ${bad.length} falliti su ${runs.length}`);
    if (bad.length) problems.push(`${wf}: run fallito il ${bad[0].createdAt} ${bad[0].url}`);
  }
}

// Il passo Threads ha continue-on-error: un suo guasto si vede dal conteggio qui sopra.
const report = [...lines, '', ...(problems.length ? problems.map((p) => '❌ ' + p) : ['✅ post regolari'])].join('\n');
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '```\n' + report + '\n```\n');
for (const p of problems) console.log(`::error::${p}`);
process.exit(problems.length ? 1 : 0);
