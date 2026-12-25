/**
 * dialettica-lexicon.mjs — il lessico operativo di mercato, in 13 lingue.
 *
 * Un solo elenco per tutti: la guardia del build (check-dialettica.mjs), il
 * giro di schermate (qa-dialettica.mjs) e i bot. Parte dall'elenco che
 * `atp_signposts.js` usa già per i post (ATP_SP_BANNED) e lo estende alle
 * altre lingue e al significato, non solo alle parole inglesi.
 *
 * Ogni voce è un'espressione regolare con un motivo. Le parole che hanno anche
 * un senso comune («long» di `month: 'long'`, «position» di un pianeta, «तेज़ी
 * से» = rapidamente) NON stanno qui da sole: ci stanno nella forma operativa
 * («long position», «go long»). Le eccezioni vere si dichiarano per nome della
 * chiave in check-dialettica.mjs, ognuna col suo motivo.
 */

/** Confini di parola che funzionano anche con accenti e cirillico. */
const L = '(?<![\\p{L}\\p{N}_])'
const R = '(?![\\p{L}\\p{N}_])'
const w = (body, flags = 'giu') => new RegExp(`${L}(?:${body})${R}`, flags)

export const LEXICON = [
  // --- inglese, usato in tutte le lingue -----------------------------------
  { why: 'direzione: bull/bear', re: w('bullish|bearish|bullishness|bearishness|(?:bull|bear) markets?|bulls and bears|(?:bull|bear) (?:run|trap|cycle|phase)s?|cripto bull|crypto bull') },
  { why: 'direzione: Bull/Bear come etichetta', re: w('Bull|BULL|Bear|BEAR|Bulls|Bears|BULLISH|BEARISH', 'gu') },
  { why: 'direzione: LONG/SHORT come etichetta', re: w('LONG|SHORT', 'gu') },
  { why: 'direzione: Long/Short in coppia', re: w('longs?\\s*(?:/|\\||·|,|-|–|and|or|e|o|y|et|ou|und|oder|en|of|и|или)\\s*(?:neutral\\w*\\s*(?:/|,|and|or|e|o)\\s*)?shorts?') },
  { why: 'operatività: posizione long/short', re: w('go(?:ing|es)? (?:long|short)|(?:long|short)[- ](?:position|positions|bias|signal|signals|side|trade|trades|only|setup|call|calls)|short[- ]?selling|always[- ]long|(?:posizion[ei]|posici[oó]n(?:es)?|positions?|posi[cç][aãõo]\\w*) (?:long|short|lunghe?|corte?|larga?s?|corta?s?)') },
  { why: 'operatività: comprare/vendere', re: w('buy(?:ing)?[ /&-]*(?:or|and)?[ /&-]*sell(?:ing)?|(?:buy|sell|trading|trade|entry|exit)[- ]signals?|strong (?:buy|sell)|buy now|sell now|buy zone|sell zone|buy the dip') },
  { why: 'operatività: livelli e obiettivi', re: w('take[- ]?profits?|stop[- ]?loss(?:es)?|price targets?|target prices?|entry (?:point|price|level|zone)s?|exit (?:point|price|level|zone)s?|support and resistance|supporto e resistenza|risk[/ -]?reward') },
  { why: 'promessa: opportunità, rendimento', re: w('investment opportunit(?:y|ies)|opportunit[àa] d[\'’i]\\s?investimento|expected returns?|rendiment[oi] attes[oi]|market[- ]beating|outperform\\w*|underperform\\w*') },
  { why: 'classifica di asset', re: w('favou?red assets?|asset(?:s)? (?:favou?red|favoriti|favorit[oi]|preferred)|favoured markets?|favored markets?|best assets?|top (?:picks?|assets?)|winners? and losers?') },
  { why: 'gergo di mercato', re: w('short[- ]?(?:vol|volatility|liquidity|squeeze|interest)|sell[- ]?offs?|pump\\s*(?:&|and|e|-)\\s*dump|break[- ]?outs?|break[- ]?downs? (?:level|zone)|(?:market|stocks?|prices?|crypto|gold|relief|bull|bear)[- ]rall(?:y|ies)|rally (?:di |del |dei |delle )(?:mercat|bors|prezz|azion)\\w*|risk[- ]o(?:n|ff)|market bias|bias (?:di |del )?mercato|mean reversion|scalping|day[- ]?trading|swing[- ]?trading') },
  // --- frasi intere, in tutte le lingue: l'ordine, la promessa, la bravura ----
  { why: 'direzione: Long/Short/Bull/Bear dopo «segnale» o «tendenza»', re: w('(?:segnale|signal|bias|se[ñn]al|sinal|Signal|signaal|сигнал|trend|tendenza|tendencia|tend[eê]ncia|tendance)\\s*[::]?\\s*(?:long|short|bull|bear)|asset bull\\s*/\\s*bear|(?:up|down)trends?') },
  { why: 'operatività: ordine su uno strumento', re: w('(?:compra|comprate|acquista|acquistate|vendi|vendete|buy|sell|achetez|vendez|kaufe|kaufen Sie|verkaufe|verkaufen Sie|koop|verkoop|купите|купить|продайте|продать)\\s+(?:il |lo |la |le |the |el |los |de l[’\']|du |das |den |l[’\'])?(?:oro|gold|goud|bitcoin|btc|ethereum|eth|crypto|cripto|criptovalut\\w+|azion[ei]|stocks?|shares|actions|acciones|a[cç][oõ]es|Aktien|aandelen|petrolio|oil|золото|биткоин|акции)|(?:achetez|vendez) (?:de )?l[’\']or|(?:compra|acquista|vendi) (?:ora|adesso|subito)|compre agora|venda agora|compra ya|vende ya|achetez maintenant|vendez maintenant|jetzt (?:kaufen|verkaufen)|nu (?:kopen|verkopen)') },
  { why: 'promessa: il prezzo salirà o scenderà', re: w('(?:prices?|markets?|stocks?|gold|bitcoin) (?:will|is going to|are going to|is set to|are set to) (?:rise|fall|drop|climb|surge|crash|rally)|(?:il mercato|i mercati|la borsa|le borse|il prezzo|i prezzi|l[’\']oro|bitcoin) (?:salir|scender|croller)\\p{L}+|(?:el mercado|los mercados|el precio|o mercado|o preço) (?:subir|bajar|cair)\\p{L}*') },
  { why: 'promessa: favorevole per uno strumento', re: w('(?:favorevol[ei]|favou?rable|günstig|favorável|gunstig|благоприятн\\p{L}*)\\s+(?:per|for|para|pour|für|voor|для)\\s+(?:il |la |le |lo |the |el |o |l[’\'])?(?:bitcoin|btc|ethereum|crypto|cripto|oro|gold|goud|or|azion[ei]|stocks?|borsa|borse|Aktien|золота|биткоина)') },
  { why: 'promessa: percentuale di successo', re: w('win[- ]?rates?|hit[- ]?rates?|success rates?|accuracy of past (?:calls|signals|forecasts)|historical accuracy|market tone|tasso di successo|probabilit[àa] di successo|percentuale di successo|accuratezza storica|tono (?:di|del) mercato|tasa de (?:éxito|acierto)|taxa de (?:sucesso|acerto)|taux de (?:réussite|succès)|Trefferquote|Erfolgsquote|slagingspercentage|процент\\p{L}* (?:успех|попадан)\\p{L}*|точность прошлых') },
  { why: 'promessa: percentuale di successo (zh/ja/ko/ar/hi)', re: /胜率|准确率|勝率|的中率|(?<!상)승률|적중률|نسبة النجاح|معدل النجاح|सफलता दर/gu },
  { why: 'operatività: ordine (zh/ja/ko/ar/hi)', re: /买(?:黄金|比特币|股票)|卖(?:黄金|比特币|股票)|(?:金|ビットコイン|株)を(?:買|売)|(?:금|비트코인|주식)을? ?(?:사세요|파세요)|اشتر(?:ِ|ي)? (?:الذهب|البيتكوين)|(?:सोना|बिटकॉइन|शेयर) (?:खरीदें|बेचें)/gu },
  // --- italiano -------------------------------------------------------------
  { why: 'direzione (it)', re: w('rialzist[aei]|ribassist[aei]|al rialzo|al ribasso|in rialzo|in ribasso|di rialzo|di ribasso|rialzo|ribasso|toro e orso') },
  { why: 'operatività (it)', re: w('segnal[ei] (?:di )?(?:trading|acquisto|vendita|operativ[oi]|d[\'’]ingresso|di ingresso)|compra(?:re)?[ /]*(?:o|e|/)[ /]*vend(?:i|ere)|compra ora|vendi ora|(?:punto|prezzo|livello) d[\'’i]\\s?(?:ingresso|entrata|uscita)|mercati? favorit[oi]|settor[ei] favorit[oi]') },
  // --- spagnolo e portoghese ------------------------------------------------
  { why: 'direzione (es/pt)', re: w('alcistas?|bajistas?|altistas?|baixistas?|al alza|a la baja|em alta|em baixa|(?:sesgo|tendencia|vi[eé]s|tend[eê]ncia|leitura|sinal) (?:de )?(?:alza|baja|alta|baixa)|en alza|en baja') },
  { why: 'operatività (es/pt)', re: w('se[ñn]al(?:es)? de (?:trading|compra|venta|operaci[oó]n)|sina(?:l|is) de (?:trading|compra|venda|negocia[cç][aã]o)|comprar?[ ]*(?:o|y|/|ou|e)[ ]*vend(?:er|e|a)|activos favorecidos|ativos favorecidos|mercados favorecidos') },
  // --- francese -------------------------------------------------------------
  { why: 'direzione (fr)', re: w('haussi(?:er|ère|ers|ères)|baissi(?:er|ère|ers|ères)|à la hausse|à la baisse|en hausse|en baisse') },
  { why: 'operatività (fr)', re: w('signa(?:l|ux) (?:de trading|d[\'’]achat|de vente|d[\'’]entrée)|achet(?:er|ez) ou (?:de )?vend(?:re|ez)|actifs favorisés|marchés favorisés') },
  // --- tedesco e olandese ---------------------------------------------------
  { why: 'direzione (de/nl)', re: w('bullisch\\w*|bärisch\\w*|baerisch\\w*|Bullen|Bären|Aufwärtstrend|Abwärtstrend|steigende[nr]? Kurse|fallende[nr]? Kurse|stijgende koers\\w*|dalende koers\\w*|opwaartse trend|neerwaartse trend') },
  { why: 'operatività (de/nl)', re: w('(?:Kauf|Verkauf|Handels|Trading|Einstiegs)s?signale?|(?:kauf|verkauf)en oder (?:ver)?kaufen|(?:koop|verkoop|handels)signa(?:al|len)|kopen of (?:te )?verkopen|begünstigte (?:Assets|Werte|Märkte)|begunstigde (?:activa|markten)') },
  // --- russo ----------------------------------------------------------------
  { why: 'direzione (ru)', re: w('быч\\p{L}*|медвеж\\p{L}*|быки?|быков|медвед\\p{L}*|лонг\\p{L}*|шорт\\p{L}*|на повышение|на понижение') },
  { why: 'operatività (ru)', re: w('(?:торгов\\p{L}+|сигнал\\p{L}* на) (?:сигнал\\p{L}*|покупку|продажу)|покупать или продавать|купить или продать|тейк-профит|стоп-лосс') },
  // --- cinese, giapponese, coreano: nessun confine di parola ----------------
  { why: 'direzione (zh)', re: /看涨|看跌|看漲|看多|看空|做多|做空|多头|空头|利好|利空|牛市|熊市/gu },
  { why: 'operatività (zh)', re: /买入|卖出|交易信号|止损|止盈|目标价|入场|买卖信号|受青睐的资产/gu },
  { why: 'direzione (ja)', re: /強気|弱気|(?<![ァ-ヴー])ブル(?:ル?ッシュ)?(?![ーァ-ヴ])|(?<![ァ-ヴー])ベア(?![ーァ-ヴ])|(?<![・ァ-ヴー])ロング(?![ァ-ヴー])|(?<![ァ-ヴー])ショート(?![ァ-ヴー])|上昇相場|下落相場|買い目線|売り目線/gu },
  { why: 'operatività (ja)', re: /売買シグナル|買いシグナル|売りシグナル|トレードシグナル|取引シグナル|損切り|利確|目標株価|有利な銘柄/gu },
  { why: 'direzione (ko)', re: /강세|약세|상승장|하락장|롱\s*포지션|숏\s*포지션|(?<![가-힣])[롱숏](?![가-힣])|불장|베어/gu },
  { why: 'operatività (ko)', re: /매수|매도|매매\s*신호|거래\s*신호|손절|익절|목표\s?주가|목표\s?가격|유리한 자산/gu },
  // --- arabo e hindi --------------------------------------------------------
  // «صاعد» da solo è anche l'Ascendente e il grado che sorge: conta accanto a
  // una parola di mercato, o quando è tutta l'etichetta.
  { why: 'direzione (ar)', re: /(?:اتجاه|الاتجاه|سوق|السوق|أسواق|الأسواق|موجة|قراءة|إشارة|نظرة|ميل|انحياز)\s+(?:ال)?(?:صاعد|هابط)ة?|^(?:صاعد|هابط)$|صعودي|هبوطي|سوق الثيران|سوق الدببة|ثيراني|دببي/gu },
  { why: 'operatività (ar)', re: /إشار(?:ة|ات) (?:ال)?(?:تداول|شراء|بيع)|وقف الخسارة|جني الأرباح|السعر المستهدف|الأصول المفضلة/gu },
  { why: 'direzione (hi)', re: /बुलिश|बेयरिश|तेज़ी(?!\s*से)|तेजी(?!\s*से)|मंदी|मन्दी|तेजड़िय|मंदड़िय/gu },
  { why: 'operatività (hi)', re: /ट्रेडिंग सिग्नल|खरीदें या बेचें|ख़रीदें या बेचें|स्टॉप लॉस|लक्ष्य मूल्य|पसंदीदा एसेट/gu },
]

/** «Segnale di trading» nelle 13 lingue: lecito solo nelle avvertenze che lo negano. */
export const SIGNAL = /segnal[ei] operativ[oi]|segnale di trading|trading signals?|señal de trading|signal de trading|signal d['’]entrée|sinal de trading|Handelssignal|handelssigna\w+|торгов\p{L}+ сигнал\p{L}*|交易信号|(?:売買|取引)シグナル|(?:매매|거래) ?신호|إشارة تداول|ट्रेडिंग सिग्नल/iu

/** Etichette intere: «Long» o «Bear» da soli, quando sono tutto ciò che si legge. */
export const LABEL = /^\s*(?:long|short|bull|bear|longs|shorts|bulls|bears)\s*$/iu

/** Cerca il lessico in un testo. Torna `{word, why, context}` per ogni caso. */
export function scanText(text, _lang) {
  const out = []
  const s = String(text ?? '')
  for (const { re, why } of LEXICON) {
    re.lastIndex = 0
    for (const m of s.matchAll(re)) {
      const i = m.index ?? 0
      out.push({ word: m[0], why, index: i, context: s.slice(Math.max(0, i - 45), i + m[0].length + 45).replace(/\s+/g, ' ') })
    }
  }
  return out
}
