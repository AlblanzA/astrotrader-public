// Nomi dei segni, etichette di dignità e testi di interfaccia per la serie «pianeta nei segni» (9 lingue).
var SGL = ['♈︎','♉︎','♊︎','♋︎','♌︎','♍︎','♎︎','♏︎','♐︎','♑︎','♒︎','♓︎'];
var SN = {
 en:{n:['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces']},
 it:{n:['Ariete','Toro','Gemelli','Cancro','Leone','Vergine','Bilancia','Scorpione','Sagittario','Capricorno','Acquario','Pesci']},
 es:{n:['Aries','Tauro','Géminis','Cáncer','Leo','Virgo','Libra','Escorpio','Sagitario','Capricornio','Acuario','Piscis']},
 pt:{n:['Áries','Touro','Gêmeos','Câncer','Leão','Virgem','Libra','Escorpião','Sagitário','Capricórnio','Aquário','Peixes']},
 fr:{n:['Bélier','Taureau','Gémeaux','Cancer','Lion','Vierge','Balance','Scorpion','Sagittaire','Capricorne','Verseau','Poissons']},
 ru:{n:['Овен','Телец','Близнецы','Рак','Лев','Дева','Весы','Скорпион','Стрелец','Козерог','Водолей','Рыбы'],
     loc:['Овне','Тельце','Близнецах','Раке','Льве','Деве','Весах','Скорпионе','Стрельце','Козероге','Водолее','Рыбах']},
 hi:{n:['मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुंभ','मीन']},
 ja:{n:['牡羊座','牡牛座','双子座','蟹座','獅子座','乙女座','天秤座','蠍座','射手座','山羊座','水瓶座','魚座']},
 zh:{n:['白羊座','金牛座','双子座','巨蟹座','狮子座','处女座','天秤座','天蝎座','射手座','摩羯座','水瓶座','双鱼座']}
};
// Dignità essenziali: D domicilio, E esaltazione, X esilio, F caduta
var DL = {
 en:{D:'domicile',E:'exaltation',X:'detriment',F:'fall'}, it:{D:'domicilio',E:'esaltazione',X:'esilio',F:'caduta'},
 es:{D:'domicilio',E:'exaltación',X:'exilio',F:'caída'}, pt:{D:'domicílio',E:'exaltação',X:'exílio',F:'queda'},
 fr:{D:'domicile',E:'exaltation',X:'exil',F:'chute'}, ru:{D:'обитель',E:'экзальтация',X:'изгнание',F:'падение'},
 hi:{D:'स्वराशि',E:'उच्च',X:'शत्रु-राशि',F:'नीच'}, ja:{D:'ドミサイル',E:'エグザルテーション',X:'デトリメント',F:'フォール'},
 zh:{D:'入庙',E:'旺',X:'陷',F:'落'}
};
// Nome del pianeta con articolo (come nelle schede «nelle 12 case»)
var PN = {
 en:{sole:'the Sun',luna:'the Moon',mercurio:'Mercury',venere:'Venus',marte:'Mars',giove:'Jupiter',saturno:'Saturn',urano:'Uranus',nettuno:'Neptune',plutone:'Pluto'},
 it:{sole:'il Sole',luna:'la Luna',mercurio:'Mercurio',venere:'Venere',marte:'Marte',giove:'Giove',saturno:'Saturno',urano:'Urano',nettuno:'Nettuno',plutone:'Plutone'},
 es:{sole:'el Sol',luna:'la Luna',mercurio:'Mercurio',venere:'Venus',marte:'Marte',giove:'Júpiter',saturno:'Saturno',urano:'Urano',nettuno:'Neptuno',plutone:'Plutón'},
 pt:{sole:'o Sol',luna:'a Lua',mercurio:'Mercúrio',venere:'Vênus',marte:'Marte',giove:'Júpiter',saturno:'Saturno',urano:'Urano',nettuno:'Netuno',plutone:'Plutão'},
 fr:{sole:'le Soleil',luna:'la Lune',mercurio:'Mercure',venere:'Vénus',marte:'Mars',giove:'Jupiter',saturno:'Saturne',urano:'Uranus',nettuno:'Neptune',plutone:'Pluton'},
 ru:{sole:'Солнце',luna:'Луна',mercurio:'Меркурий',venere:'Венера',marte:'Марс',giove:'Юпитер',saturno:'Сатурн',urano:'Уран',nettuno:'Нептун',plutone:'Плутон'},
 hi:{sole:'सूर्य',luna:'चंद्र',mercurio:'बुध',venere:'शुक्र',marte:'मंगल',giove:'गुरु',saturno:'शनि',urano:'यूरेनस',nettuno:'नेपच्यून',plutone:'प्लूटो'},
 ja:{sole:'太陽',luna:'月',mercurio:'水星',venere:'金星',marte:'火星',giove:'木星',saturno:'土星',urano:'天王星',nettuno:'海王星',plutone:'冥王星'},
 zh:{sole:'太阳',luna:'月亮',mercurio:'水星',venere:'金星',marte:'火星',giove:'木星',saturno:'土星',urano:'天王星',nettuno:'海王星',plutone:'冥王星'}
};
// Interfaccia: pre (titolo scheda), lead, gutL («In breve»), cta, sumT (titolo riepilogo), sumL (sottotitolo riepilogo)
var SUI = {
 en:{pre:(P,S)=>`If you have ${P} in ${S}, you probably:`,lead:"you'll recognise yourself in at least three of these",gutL:'In one line:',cta:(P)=>`Don't know which sign your ${P.replace(/^the /,'')} is in? The natal chart is free.`,sumT:(P)=>`${cap(P)} in the 12 signs`,sumL:'Swipe to find yours'},
 it:{pre:(P,S)=>`Se hai ${P} in ${S}, probabilmente:`,lead:'ti riconoscerai in almeno tre di queste',gutL:'In breve:',cta:(P)=>`Non sai in che segno hai ${P}? Il tema natale è gratuito.`,sumT:(P)=>`${cap(P)} nei 12 segni`,sumL:'Scorri per trovare il tuo'},
 es:{pre:(P,S)=>`Si tienes ${P} en ${S}, probablemente:`,lead:'te reconocerás en al menos tres de estas',gutL:'En una línea:',cta:(P)=>`¿No sabes en qué signo tienes ${P}? La carta natal es gratis.`,sumT:(P)=>`${cap(P)} en los 12 signos`,sumL:'Desliza para encontrar el tuyo'},
 pt:{pre:(P,S)=>`Se você tem ${P} em ${S}, provavelmente:`,lead:'você vai se reconhecer em pelo menos três destas',gutL:'Em uma linha:',cta:(P)=>`Não sabe em que signo está ${P}? O mapa natal é grátis.`,sumT:(P)=>`${cap(P)} nos 12 signos`,sumL:'Deslize para encontrar o seu'},
 fr:{pre:(P,S)=>`Si tu as ${P} en ${S}, probablement :`,lead:'tu te reconnaîtras dans au moins trois de ces phrases',gutL:'En une ligne :',cta:(P)=>`Tu ne sais pas dans quel signe tu as ${P} ? Le thème natal est gratuit.`,sumT:(P)=>`${cap(P)} dans les 12 signes`,sumL:'Fais défiler pour trouver le tien'},
 ru:{pre:(P,S)=>`Если у вас ${P} в ${S}, скорее всего:`,lead:'вы узнаете себя минимум в трёх из этих пунктов',gutL:'Коротко:',cta:(P)=>`Не знаете, в каком знаке у вас ${P}? Натальная карта бесплатна.`,sumT:(P)=>`${P} в 12 знаках`,sumL:'Листайте, чтобы найти свой'},
 hi:{pre:(P,S)=>`यदि आपका ${P} ${S} में है, तो संभवतः:`,lead:'आप इनमें से कम से कम तीन में अपने को पहचानेंगे',gutL:'संक्षेप में:',cta:(P)=>`नहीं पता कि आपका ${P} किस राशि में है? जन्म कुंडली मुफ़्त है।`,sumT:(P)=>`12 राशियों में ${P}`,sumL:'अपनी राशि खोजने के लिए स्वाइप करें'},
 ja:{pre:(P,S)=>`${P}が${S}なら、おそらく：`,lead:'少なくとも三つは当てはまるはずです',gutL:'ひとことで：',cta:(P)=>`${P}がどの星座にあるか分かりませんか？ネイタルチャートは無料です。`,sumT:(P)=>`12星座の${P}`,sumL:'スワイプして自分の星座を探しましょう'},
 zh:{pre:(P,S)=>`如果你的${P}落在${S}，你很可能：`,lead:'这些里至少有三条会说中你',gutL:'一句话：',cta:(P)=>`不知道你的${P}在哪个星座？本命盘免费。`,sumT:(P)=>`十二星座中的${P}`,sumL:'滑动找到你的星座'}
};
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
