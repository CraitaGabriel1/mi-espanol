# Mi Español – aplicația ta de spaniolă

Aplicație web instalabilă (PWA): se pune pe telefon cu logo propriu, se deschide pe tot ecranul ca o aplicație normală și merge și fără internet. Progresul se salvează pe telefon.

## Structura codului

```
mi-espanol/
├── index.html              ecranul aplicației (taburile Azi, Plan, Progres, Greșeli)
├── manifest.webmanifest    numele, logoul și culorile aplicației instalate
├── sw.js                   service worker: aplicația merge și offline
├── css/style.css           tot designul
├── icons/                  logoul (svg + png pentru Android și iPhone)
└── js/
    ├── data/weeks.js       planul de 13 săptămâni (cuvinte, gramatică, seriale, melodii)
    ├── data/lessons.js     cele 10 lecții „Primii pași” de la zero
    ├── platform.js         AI (Claude, opțional) și voce (citire + dictare)
    ├── core.js             starea, XP, nivelurile, streak-ul, ecranele
    ├── lessons.js          logica lecțiilor de la zero
    ├── games.js            jocurile: ce ai reținut, joc de rol, dictare, quiz, cartonașe
    ├── auth.js             conturile: login cu nume + PIN, mai mulți utilizatori pe un telefon
    └── main.js             pornirea, salvarea locală, setările, copia de siguranță
```

## Cum o pui pe telefon (cel mai simplu, gratis, 5 minute)

Aplicația trebuie să stea pe un link `https://` ca telefonul s-o poată instala.

1. Pe calculator, intră pe **https://app.netlify.com/drop** și fă-ți cont gratuit.
2. Dezarhivează fișierul `.zip` și **trage folderul `mi-espanol`** în pagina Netlify.
3. Primești un link de forma `https://nume-aleator.netlify.app`. Trimite-l pe telefon.
4. Pe telefon deschide linkul și instalează:
   - **Android (Chrome):** meniul ⋮ → „Instalează aplicația” sau „Adaugă pe ecranul de pornire”.
   - **iPhone (Safari):** butonul de partajare → „Adaugă pe ecranul principal”.
5. Gata: apare iconița cu „ñ” și aplicația se deschide pe tot ecranul.

Alternativă: GitHub Pages (urci folderul într-un repository și activezi Pages din Settings).

## Jocurile cu AI (opțional)

Lecțiile de la zero, planul, dictarea cu exemple, cartonașele, XP-ul și streak-ul merg fără AI.
Pentru „Ce ai reținut?”, jocul de rol, quiz-ul și dictarea generată ai nevoie de o cheie API Claude:

1. Fă-ți cont pe **https://platform.claude.com** și creează o cheie API (se plătește după utilizare).
2. În aplicație: tabul **Progres** → **Setări** → lipește cheia → „Salvează cheia”.

Cheia rămâne doar pe telefonul tău, dar oricine are telefonul tău deblocat o poate vedea. Nu folosi aplicația cu cheie pe un telefon străin.

## Conturile

La prima deschidere, fiecare își face un cont cu nume și PIN (4-6 cifre). Pe același telefon pot fi mai multe conturi, fiecare cu progresul lui. Contul există doar pe telefonul respectiv (nu e un cont online).

## Progresul

Se salvează automat pe telefon. Din **Progres → Setări** poți descărca o copie (fișier `.json`) și o poți încărca pe alt telefon.
Dacă ștergi datele browserului, progresul se pierde, așa că fă o copie din când în când.

## Cum schimbi ceva

- Alt serial sau altă melodie: editează `js/data/weeks.js`.
- Alte lecții de început: editează `js/data/lessons.js`.
- După orice schimbare, mărește `VERSION` în `sw.js` (ex. `mi-espanol-v2`) ca telefoanele să ia versiunea nouă.
