# Reel di approfondimento (deep)
- Motore: `scripts/reel/reel_deep.py master.json out.mp4 LANG` (LANG: en,it,es,pt,fr,ru,zh,ja,hi). `STILLS=1,7,16 python3 ... ` salva solo fotogrammi PNG per controllo.
- Master: un JSON per reel in `scripts/reel/deep/<id>.json`; ogni testo è un array di 9 stringhe nell'ordine [en,it,es,pt,fr,ru,zh,ja,hi]. Modello completo: `saturno.json`.
- UI (categorie, tradizioni, tag, CTA) in `deep/ui.json`. Tag pagina = chiave di ui.tag (bab, hell, ved, chi, mod, cmp, sky, r_*...).
- Regole: «traditions» mai «schools»; niente previsioni su prezzi; terminologia astrologica corretta (esaltazione, domicilio, caduta, esilio); testi brevi: ~100 s max per video (controllare la riga «durata»); glifi solo disegnati.
- Controllo obbligatorio: renderizzare i fotogrammi in tutte le 9 lingue e guardarli (zh/ja/hi/ru in particolare).
