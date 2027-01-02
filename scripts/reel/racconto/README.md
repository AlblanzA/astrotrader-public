# Reel-racconto (serie F)

Video verticali narrati in stile teatro d'ombre: una parabola diversa per ogni tema (pianeta in casa, pianeta in segno, pianeta, retrogrado, punto), con voce femminile che interpreta.

- **Scrittura**: `storie/<id>.<lingua>.json` (copione, etichette, regia della voce) e `parabole/<id>.js` (scene e animazioni del racconto). Regole, formato e controlli in `PROMPT-PRODUZIONE.md`; ordine dei temi in `coda.json`; mondi già usati in `mondi.md`.
- **Grafica**: `art.js` (primitive) + `nucleo_gen.js` (ruota, glifi, scene comuni) + la parabola; `costruisci.py` monta la pagina per HyperFrames.
- **Voce**: catena per lingua in `voci.json`. `recita.py` (Qwen3-TTS VoiceDesign, regia per scena) → `timbro.py` (conversione di voce Chatterbox verso `timbri/<lingua>.wav`) → per le lingue diverse dall'inglese `pronuncia.py` (rilettura Chatterbox Multilingual sulla guida) → `voce.py` (pause, volume, sottotitoli) → `musica.py`.
- **Fabbrica**: `fabbrica.sh <id> <lingua> <out.mp4>`, con i controlli di `controlla.py`. Su GitHub: workflow «Reels pre-render F», che parte a mano o quando cambia un file in `richieste/` (`{"temi": [...], "lingue": [...]}`), salta i video già presenti e carica nelle Release `reelf1-<gruppo>`; i rapporti vanno in `reelf1-rapporti`. Con `"rifai": true` la richiesta rifà anche i video già caricati. A ogni push contano solo i file di `richieste/` aggiunti o cambiati in quel push: cancellare le richieste eseguite non fa partire niente. Avviata a mano senza temi, la fabbrica legge tutta la cartella; se è vuota fa tutti i copioni che non hanno ancora il video. `.gitkeep` tiene in piedi la cartella: non si cancella. Un video che supera di poco la durata massima viene accorciato dal motore (`stringi.py`, voce più veloce al massimo dell'8%); se non basta, lo scarto arriva prima del render e va accorciato il copione.
- **Tempi misurati su 2 core**: voce circa 25 minuti, render 12,5 minuti per video.

Tutto con strumenti gratuiti e locali. Nessuna credenziale in questa cartella.
