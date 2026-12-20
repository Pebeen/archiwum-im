# Aktualizacja: modul publikacji PDF

Ta aktualizacja rozszerza wersje **archiwum-im-uwr-szata-instytutu.zip**.

## Co zostaje bez zmian?

- Wszystkie fotografie w `src/assets/photos/`.
- Podpisy `src/content/photos/` i rozdzialy `src/content/chapters/`.
- Generator `scripts/auto-descriptions.mjs` i `src/pages/zdjecia/`.
- Miniatury WebP, nawigacja strzalkami, linki do oryginalow i uklady kart.

## Najbezpieczniejsza aktualizacja istniejacego projektu

Zrob kopie projektu lub wykonaj commit przed aktualizacja.

Jesli bazujesz na poprzedniej paczce bez wlasnych zmian w kodzie, rozpakuj
**archiwum-im-uwr-publikacje-patch.zip** do korzenia projektu, zachowujac
strukture katalogow. Paczka aktualizacyjna nie zawiera zadnych fotografii,
rozdzialow ani podpisow zdjec.

Paczka aktualizacyjna zawiera:

- `package.json` (polecenia npm dla PDF)
- `astro.config.mjs` (druga integracja, tylko PDF)
- `src/content.config.ts` (dodatkowa kolekcja `publications`)
- `src/layouts/BaseLayout.astro` (jeden nowy link w menu)
- `src/styles/global.css` (dopisana sekcja CSS publikacji)
- `src/pages/publikacje.astro` (nowa podstrona)
- `scripts/auto-publications.mjs` (generator i obserwacja plikow PDF)
- `tests/auto-publications.test.mjs` (testy generatora)
- `public/pdfs/.gitkeep` i `src/content/publications/.gitkeep`

**Jesli zmieniales samodzielnie ktorys z powyzszych plikow kodu, nie
nadpisuj go bez porownania roznic.** W takim wypadku najlepiej scalic
zmiany w Git. Dotyczy to szczegolnie `global.css` i `BaseLayout.astro`.

## Codzienna praca

1. Kopiujesz `artykul.pdf` do `public/pdfs/`.
2. Podczas `npm run dev` albo `npm run sync:publications` automatycznie
   powstaje `src/content/publications/artykul.md`.
3. W edytorze poprawiasz `title`, `authors`, `journal`, `year`, `volume`,
   `issue` oraz `pages`.
4. Zapisujesz PDF i plik .md do repozytorium i publikujesz na GitHub Pages.

Nie nalezy traktowac roboczych podpisow jako zweryfikowanych danych naukowych.

## Szybki test

```bash
npm install
npm run test:captions
npm run test:publications
npm run dev
```

W przegladarce otworz `http://localhost:4321/publikacje/`.

Pełna instrukcja i wazne uwagi dotyczace GitHub Pages sa w `README.md`.
