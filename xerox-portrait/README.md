# Xerox Portrait (prototipo)

Carosello di stili -> dati + foto -> ritratto nello stile scelto (Leonardo Nano Banana 2) -> video parlato (HeyGen) con sottofondo.

- Stili, descrizioni FR/EN e prompt: `styles.js` (l'ordine e' quello del carosello)
- Immagini del carosello: `public/img/styles/<stile>.jpg`
- Testi della pagina (titoli, frase dell'invito, data e luogo): oggetto `T` in `public/index.html`
- Logo: metti `public/img/logo.svg` o `logo.png` (se manca compare la scritta XEROX)
- Sottofondo: `audio/ambience.mp3`; per uno stile specifico `audio/ambience-<stile>.mp3` (es. `ambience-gatsby.mp3`)
- Pagina di prova interna: `/lab.html` (ritratto per stile senza video, scelta voci HeyGen)

Variabili su Render: vedi `.env.example`.
