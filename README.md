# Ivana Schotterlová — Webová vizitka

Jednoduchá statická webová vizitka (čisté HTML, CSS a JavaScript bez nutnosti buildu) pro paní **Ivanu Schotterlovou** — coaching, komplexní kondiční trénink a poradenství — s připravenou integrací rezervačního systému **Reservanto.cz**.

## Struktura projektu

```text
projects/ivana-schotterlova/
├── index.html            # Hlavní stránka (Hero, Služby, Rezervace, Kontakt)
├── styles.css            # Design systém (moderní sportovní / kondiční styl)
├── app.js                # Interaktivní Reservanto.cz mock widget + přepínač na ostrý embed
├── assets/
│   └── ivana-avatar.jpg  # Upravený portrétní medailonek na tmavém pozadí
└── README.md
```

## Jak přepnout na ostrý Reservanto.cz widget

Aktuálně web zobrazuje plně funkční interaktivní náhled (**mock**) rezervačního widgetu. Jakmile budete mít rezervační odkaz z účtu na [Reservanto.cz](https://www.reservanto.cz):

1. Otevřete soubor `app.js`.
2. Na začátku souboru upravte objekt `RESERVANTO_CONFIG`:

```js
const RESERVANTO_CONFIG = {
  mode: 'iframe',
  iframeUrl: 'https://booking.reservanto.cz/Modal/?id=VASE_ID',
  iframeTitle: 'Online rezervace — Ivana Schotterlová (Reservanto.cz)',
};
```

3. Uložte změnu — sekce **Rezervace** automaticky načte ostrý rezervační widget místo demo náhledu.

## Co doplnit před spuštěním do produkce

- **Kontaktní údaje** v patičce v `index.html` (e-mail, telefon, lokalita / studio, případně IČO a sociální sítě).
- **Reservanto.cz URL** v `app.js` (viz výše).

## Lokální náhled

```bash
cd projects/ivana-schotterlova
python3 -m http.server 8080
```

Následně otevřete `http://localhost:8080` v prohlížeči.

## Nasazení (hosting zdarma)

Protože jde o čistý statický web bez backendu, lze složku `projects/ivana-schotterlova/` nasadit během minuty například na:
- **Cloudflare Pages** (root directory: `projects/ivana-schotterlova`, build command: prázdné)
- **GitHub Pages** nebo **Netlify**
