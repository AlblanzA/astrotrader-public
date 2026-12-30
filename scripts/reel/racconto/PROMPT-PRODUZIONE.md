# Prompt di produzione — reel-racconto di AstroTrader Pro (serie F)

Da dare a Claude (Claude Code o sessione programmata) per produrre la serie in sequenza. Scritto il 30/12/2026, dopo l'approvazione di stile, storie e voce inglese.

## Compito
Produci i prossimi N temi di `coda.json` (il primo senza `parabola: fatta`), uno alla volta, fino al controllo finale. Non saltare l'ordine. A fine sessione aggiorna `coda.json`, `PROJECT_MEMORY.md` e `docs/` del progetto.

## Che cos'è un reel-racconto
Video verticale 1080x1920 in stile teatro d'ombre, 95–135 s, con voce femminile che interpreta. Undici scene fisse:
`hook` (domanda al pubblico) → `p1`…`p4` (parabola) → `place` (casa o segno) → `trad` (due tradizioni a confronto) → `inner` (registro psicologico, poi esoterico) → `lesson` (la richiesta del pianeta) → `p5` (scioglimento della parabola + nota del master) → `cta`.

## Regole che non si toccano
1. Ogni tema ha una parabola sua: personaggi, luogo, oggetti e animazioni diversi da tutti gli altri. Prima di scrivere leggi `mondi.md` (elenco dei mondi già usati) e scegline uno nuovo.
2. La parte astrologica viene dal master `scripts/reel/deep/masters/<id>.json` del repo pubblico: non inventare attribuzioni. «Tradizioni», mai «scuole». Terminologia corretta (domicilio, esaltazione, esilio, caduta).
3. Regole di progetto: glifi solo disegnati su canvas, mai simboli Unicode; colori in `rgba()`; nessun nome di persona; nessun lessico di mercato né direzionalità, in nessuna lingua; nessuna promessa sul futuro di chi guarda.
4. La parabola porta la lezione senza nominarla: la lezione arriva solo nella scena `lesson`, in due frasi («X non ti …. Ti chiede di ….»).
5. Solo strumenti gratuiti. Niente fermi immagine: in ogni scena qualcosa si muove.

## File da scrivere per ogni tema
- `storie/<id>.en.json`: copione inglese. Campi: `id`, `lang`, `planet`, `house` o `sign`, `accent` (colore della storia), `title`, `labels`, `sfx`, `scenes` (`lines`: una frase per elemento, `|` spezza il sottotitolo), più la voce: `engine: "recita"`, `voce_desc`, `regia` (una indicazione per scena, in inglese), `pause_max`. Modello: `storie/venere-casa12.en.json`.
- `parabole/<id>.js`: le scene `p1`…`p5`, `cta` e il `motif` (l'oggetto simbolo). Modelli: `parabole/venere-casa12.js`, `parabole/mercurio-pesci.js`. Usa le primitive di `nucleo_gen.js` (`fig`, `lin`, `chart`…): non riscriverle.
- `storie/<id>.<lingua>.json` per it, es, pt, fr, ru, zh, ja, hi: stessa storia e stessa regia, testi tradotti da madrelingua (non parola per parola), etichette dal master nella lingua giusta.
- Una riga in `mondi.md`: tema, mondo, personaggi, oggetto simbolo.

## Agganci che il nucleo si aspetta
`place` riga 0 = casa o segno, riga 2 = pianeta; `trad` riga 0 e 1 = le due tradizioni; `inner` riga 0 = psicologia, riga 2 = tradizione esoterica; `lesson` riga 1 = la richiesta; `p5` ultima riga = nota del master; `cta` riga 0 = domanda, riga 1 = invito.

## Voce
Catena per lingua in `voci.json`. Inglese (approvata): `recita.py` → `timbro.py` → `voce.py`. Le altre lingue aggiungono la rilettura nella lingua (`voce-interpretata/pronuncia.py`) e un timbro madrelingua: una voce americana che legge un'altra lingua non è accettata.
Regia: descrizione fissa della voce + una frase per scena (curiosa nell'apertura, raccolta nel momento più intenso della parabola, lenta e sicura nella lezione, leggera nell'invito).

## Controlli obbligatori prima di dichiarare fatto un tema
1. `npx hyperframes check` senza errori.
2. Fotogrammi: almeno uno per scena più inizio e fine di ogni scena della parabola; guardali. Niente testo su fondo chiaro, niente figure tagliate, niente sottotitolo sotto y 1713.
3. Voce ritrascritta con whisper: ogni frase del copione presente. Se manca una parola, rigenera la scena con un altro seme (`semi`).
4. Lingue diverse dall'inglese: `voce-interpretata/accento.py` deve dare la lingua giusta sopra 0,95 in ogni scena.
5. File finale: 1080x1920, audio a −15 LUFS circa, nessun silenzio oltre 1,5 s, durata 95–135 s.
6. Ricerca delle parole vietate nei testi di tutte le lingue (`scripts/dialettica-lexicon.mjs` del repo).
Riporta sempre cosa non hai potuto verificare (l'ascolto, le lingue che nessuno legge).

## Produzione in serie
- La scrittura (copione + parabola + traduzioni + fotogrammi) è leggera e si fa qui.
- Voce e render in tutte le lingue vanno fatti dalla fabbrica su GitHub Actions (`reels-prerender-f.yml`, da creare sul modello di `reels-prerender-e.yml`): un job per gruppo e lingua, file nelle Release `reelf1-<gruppo>` come `<id>-<lingua>.mp4`, ripetibile, salta ciò che esiste.
- Calendario: tipo F in `scripts/publish-reels.mjs` sul modello del tipo E (stato in `reel/state.json`, didascalia e hashtag dal master, controllo di durata fino a 140 s).

## Tempi misurati (2 core)
Voce di un video: circa 25 minuti. Render: 12,5 minuti. Fotogrammi di controllo: 1–2 minuti.
