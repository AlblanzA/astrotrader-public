const { chromium } = require('playwright');
const L = {
 it:['Antica saggezza per i mercati moderni','Astrologia personale, esoterica e finanziaria','TEMA NATALE · TRANSITI · MERCATI · FORMAZIONE'],
 en:['Ancient wisdom for modern markets','Personal, Esoteric & Financial Astrology','NATAL CHART · TRANSITS · MARKETS · COURSES'],
 es:['Sabiduría antigua para los mercados modernos','Astrología personal, esotérica y financiera','CARTA NATAL · TRÁNSITOS · MERCADOS · FORMACIÓN'],
 pt:['Sabedoria antiga para os mercados modernos','Astrologia pessoal, esotérica e financeira','MAPA NATAL · TRÂNSITOS · MERCADOS · FORMAÇÃO'],
 fr:['La sagesse antique pour les marchés modernes','Astrologie personnelle, ésotérique et financière','THÈME NATAL · TRANSITS · MARCHÉS · FORMATION'],
 ru:['Древняя мудрость для современных рынков','Личная, эзотерическая и финансовая астрология','НАТАЛЬНАЯ КАРТА · ТРАНЗИТЫ · РЫНКИ · ОБУЧЕНИЕ'],
 zh:['古老智慧，服务现代市场','个人占星、神秘学与金融占星','本命盘 · 行运 · 市场 · 课程'],
 ja:['古代の叡智を現代の市場へ','パーソナル・エソテリック・金融占星術','ネイタルチャート · トランジット · 市場 · 講座'],
 hi:['आधुनिक बाज़ारों के लिए प्राचीन ज्ञान','व्यक्तिगत, गूढ़ और वित्तीय ज्योतिष','जन्म कुंडली · गोचर · बाज़ार · शिक्षा']};
let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const stars=Array.from({length:140},()=>{const r=rnd()*1.6+.3;return `<circle cx="${rnd()*1640}" cy="${rnd()*624}" r="${r.toFixed(1)}" fill="#fff3d0" opacity="${(rnd()*.6+.15).toFixed(2)}"/>`}).join('');
const cx=1330,cy=312,glyphs='♈♉♊♋♌♍♎♏♐♑♒♓';
const ring=(r,w,o)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#g)" stroke-width="${w}" opacity="${o}"/>`;
let wheel=ring(250,1.6,.9)+ring(205,1,.6)+ring(150,1,.45)+ring(60,1,.35);
for(let i=0;i<12;i++){const a=i*Math.PI/6-Math.PI/2,b=a+Math.PI/12;
 wheel+=`<line x1="${cx+205*Math.cos(a)}" y1="${cy+205*Math.sin(a)}" x2="${cx+250*Math.cos(a)}" y2="${cy+250*Math.sin(a)}" stroke="#e8c867" stroke-width="1.2" opacity=".8"/>`;
 wheel+=`<text x="${cx+228*Math.cos(b)}" y="${cy+228*Math.sin(b)+9}" font-size="26" text-anchor="middle" fill="#f0d489" opacity=".9" font-family="DejaVu Sans,Noto Sans Symbols,sans-serif">${glyphs[i]}︎</text>`;
 wheel+=`<line x1="${cx+60*Math.cos(a)}" y1="${cy+60*Math.sin(a)}" x2="${cx+150*Math.cos(a)}" y2="${cy+150*Math.sin(a)}" stroke="#e8c867" stroke-width=".8" opacity=".35"/>`;}
wheel+=`<polygon points="${[0,4,8].map(i=>{const a=i*Math.PI/6*1-Math.PI/2+0.2;return (cx+150*Math.cos(a))+','+(cy+150*Math.sin(a))}).join(' ')}" fill="none" stroke="#e8c867" stroke-width="1" opacity=".5"/>`;
[[-1.2,150,7],[0.5,150,5],[2.1,150,6],[3.6,150,4]].forEach(([a,r,s])=>wheel+=`<circle cx="${cx+r*Math.cos(a)}" cy="${cy+r*Math.sin(a)}" r="${s}" fill="#ffe9a8" filter="url(#glow)"/>`);
const cs=[[760,455,40],[800,440,52],[840,455,46],[880,420,60],[920,405,58],[960,380,70],[1000,395,50],[1040,350,76],[1080,330,70],[1120,300,84]];
let can='';cs.forEach(([x,y,h],i)=>{const up=i%3!==1;can+=`<line x1="${x}" y1="${y-h*0.7}" x2="${x}" y2="${y+h*0.6}" stroke="#e8c867" stroke-width="1.2" opacity=".35"/><rect x="${x-5}" y="${y-h*.35}" width="10" height="${h*.6}" fill="${up?'#e8c867':'none'}" stroke="#e8c867" stroke-width="1" opacity="${.18+i*.04}"/>`});
const svg=`<svg width="1640" height="624" style="position:absolute;left:0;top:0"><defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc8e"/><stop offset=".5" stop-color="#d9a94c"/><stop offset="1" stop-color="#f6dc8e"/></linearGradient>
<filter id="glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<radialGradient id="n1" cx="82%" cy="50%" r="45%"><stop offset="0" stop-color="#5b3fa8" stop-opacity=".55"/><stop offset="1" stop-color="#5b3fa8" stop-opacity="0"/></radialGradient>
<radialGradient id="n2" cx="30%" cy="85%" r="40%"><stop offset="0" stop-color="#1f7f8f" stop-opacity=".35"/><stop offset="1" stop-color="#1f7f8f" stop-opacity="0"/></radialGradient>
<radialGradient id="n3" cx="62%" cy="15%" r="30%"><stop offset="0" stop-color="#c0577f" stop-opacity=".25"/><stop offset="1" stop-color="#c0577f" stop-opacity="0"/></radialGradient>
</defs><rect width="1640" height="624" fill="url(#n1)"/><rect width="1640" height="624" fill="url(#n2)"/><rect width="1640" height="624" fill="url(#n3)"/>
${stars}${can}<path d="M700 470 C 850 440, 950 400, 1060 330 S 1180 250, 1260 215" fill="none" stroke="#f6dc8e" stroke-width="1.6" opacity=".55" filter="url(#glow)"/>${wheel}</svg>`;
(async()=>{const b=await chromium.launch();
 for(const [k,[t,sub,det]] of Object.entries(L)){
  const p=await b.newPage({viewport:{width:1640,height:624}});
  await p.setContent(`<body style="margin:0;width:1640px;height:624px;background:linear-gradient(120deg,#0a1024,#121a3a 55%,#0d1230);position:relative;overflow:hidden;font-family:'Noto Serif CJK SC','Noto Serif Devanagari','Noto Serif','DejaVu Serif',serif">${svg}
  <div style="position:absolute;left:130px;top:150px;color:#f8ecc4">
   <div style="font-size:98px;font-weight:700;letter-spacing:2px;text-shadow:0 0 40px rgba(240,200,100,.35)">AstroTrader <span style="color:#e8c867">Pro</span></div>
   <div style="width:300px;height:2px;background:linear-gradient(90deg,#e8c867,transparent);margin:16px 0 20px"></div>
   <div style="font-size:${k==="ru"?31:34}px;color:#f3d98a;font-style:italic;font-weight:600">${sub}</div>
   <div style="font-size:21px;color:#cfd0d8;margin-top:16px;letter-spacing:3px">${det}</div>
   <div style="font-size:29px;color:#d9d3bd;font-style:italic;margin-top:34px;opacity:.9">${t}</div>
   <div style="font-size:22px;color:#e8c867;margin-top:22px;letter-spacing:3px">ASTROTRADERPRO.COM</div></div></body>`);
  await p.screenshot({path:`../shared/cover4-${k}.png`});await p.close();}
 await b.close();})();
