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

## Misure dei testi
- Sottotitoli: ogni pezzo fra `|` sta in due righe (circa 34 lettere latine, 16 caratteri cinesi o giapponesi).
- `lesson`: la prima frase al massimo tre righe a schermo, la seconda al massimo tre (in pratica 45 lettere latine o 20 caratteri cinesi o giapponesi ciascuna).
- Titoli ed etichette: guardali nell'anteprima di ogni lingua, niente a capo che spezza una parola.
- Etichette delle tradizioni (`t1Text`, `t2Text`): una riga sola, al massimo 30 lettere latine, 25 cirilliche o devanagari, 14 caratteri cinesi o giapponesi. Se vanno a capo coprono l'etichetta sotto e la fabbrica scarta il video (`content_overlap`).

## Agganci che il nucleo si aspetta
`place` riga 0 = casa o segno, riga 2 = pianeta; `trad` riga 0 e 1 = le due tradizioni; `inner` riga 0 = psicologia, riga 2 = tradizione esoterica; `lesson` riga 1 = la richiesta; `p5` ultima riga = nota del master; `cta` riga 0 = domanda, riga 1 = invito.

## Voce
Catena per lingua in `voci.json`. Inglese (approvata): `recita.py` → `timbro.py` → `voce.py`. Italiano (approvata) e le altre lingue: la recitazione fa da guida, viene portata su un timbro madrelingua e `pronuncia.py` rilegge il testo nella lingua. Una voce americana che legge un'altra lingua non è accettata.
Regia: descrizione fissa della voce + una frase per scena (curiosa nell'apertura, raccolta nel momento più intenso della parabola, lenta e sicura nella lezione, leggera nell'invito).

## Controlli obbligatori prima di dichiarare fatto un tema
1. `npx hyperframes check` senza errori.
2. Fotogrammi: almeno uno per scena più inizio e fine di ogni scena della parabola; guardali. Niente testo su fondo chiaro, niente figure tagliate, niente sottotitolo sotto y 1713.
3. Voce ritrascritta con whisper: ogni frase del copione presente. Se manca una parola, rigenera la scena con un altro seme (`semi`).
4. Lingue diverse dall'inglese: il riconoscitore di lingua (VoxLingua107) deve dare la lingua giusta sopra 0,95 in ogni scena.
5. File finale: 1080x1920, audio a −15 LUFS circa, nessun silenzio oltre 1,8 s, durata fino a 170 s (fino a 190 s in giapponese e in cinese, che escono più lunghi; il russo è il più lungo fra le altre: lì `pause_max` 0.8 se serve).
6. Ricerca delle parole vietate nei testi di tutte le lingue (`scanText` di `scripts/dialettica-lexicon.mjs`).
Riporta sempre cosa non hai potuto verificare (l'ascolto, le lingue che nessuno legge).

## Due scrittori alla volta
Prima di cominciare un tema scrivi in `coda.json` `"stato": {"in_lavorazione": "<data e ora UTC>"}`, fai commit e push subito: così un'altra sessione non prende lo stesso tema. Salta i temi presi in carico da meno di 6 ore; uno fermo da più tempo si può riprendere.

## Come si lavora (repo `astrotrader-public`, cartella `scripts/reel/racconto/`)
1. `git pull`. Leggi `coda.json`, `mondi.md`, il master del tema e i due modelli di parabola.
2. Scrivi `storie/<id>.en.json` e `parabole/<id>.js`.
3. Anteprima muta (pochi secondi, senza voce): `python3 anteprima.py storie/<id>.en.json /tmp/a/<id>` → `python3 costruisci.py storie/<id>.en.json /tmp/a/<id> /tmp/a/<id>/project` (nel progetto servono `progetto/*.json`, i font di `ig/fonts` in `assets/fonts` e `gsap.min.js` in `assets`, come fa `fabbrica.sh`) → `npx hyperframes check` e `npx hyperframes snapshot --at <istanti stampati dall'anteprima>`. Guarda i fotogrammi e correggi finché sono puliti.
4. Scrivi le traduzioni `storie/<id>.<lingua>.json`. Fai l'anteprima e `npx hyperframes check` per tutte e nove le lingue (il controllo trova i testi che si sovrappongono) e guarda i fotogrammi almeno di it, ru, zh, ja, hi (testi più lunghi, altri alfabeti): scena `trad`, `inner`, `lesson`, `cta`.
5. Aggiorna `coda.json` e `mondi.md`, fai un commit per tema.
6. Per mandare i temi in fabbrica aggiungi `richieste/<data>-<nome>.json` con `{"temi": [...], "lingue": [...]}` e fai push su `main`: parte «Reels pre-render F», che salta i video già presenti, carica i nuovi nelle Release `reelf1-<gruppo>` e i rapporti in `reelf1-rapporti`. Leggi i rapporti: un tema è fatto solo con «controlli superati». Le richieste vecchie non vengono rifatte: la fabbrica guarda solo quelle del push; `richieste/.gitkeep` non si cancella.
7. Una lingua entra in fabbrica solo se in `voci.json` ha lo stato «approvata» e il file `timbri/<lingua>.wav` esiste.

## Calendario
Tipo F in `scripts/publish-reels.mjs` sul modello del tipo E (stato in `reel/state.json`, didascalia e hashtag dal master, durata ammessa fino a 140 s). Non ancora scritto: finché non c'è, nessun reel-racconto viene pubblicato.

## Tempi misurati (2 core)
Voce di un video: circa 25 minuti. Render: 12,5 minuti. Fotogrammi di controllo: 1–2 minuti.
