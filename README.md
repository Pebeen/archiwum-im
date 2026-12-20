# Archiwum fotograficzne Instytutu Matematycznego UWr

Statyczna galeria oparta na **Astro 7 + Markdown**, przeznaczona do publikacji na **GitHub Pages**.

> **Uwaga:** dołączone obrazy to grafiki demonstracyjne, nie historyczne fotografie Uniwersytetu Wrocławskiego. Przykładowe opisy, okresy i tytuły nie są ustalonymi faktami historycznymi.

## Szata graficzna zgodna z nową stroną IM UWr

Ta wersja używa palety **„zmierzch”** z publicznego kodu strony Instytutu: granat `#1b2d52`, bursztyn `#f2a33a`, biel i jasne błękity, oraz typografii **Manrope**. Archiwum ma własny układ kart i prezentacji fotografii; nie kopiuje logo ani pełnego menu uczelni.

- [Podgląd strony IM UWr](https://im-uwr.github.io/Web-Podglad/) — wzorzec stylistyczny. Jest to wersja **podglądowa**, jej widok mobilny może się jeszcze zmieniać.
- [Źródłowe tokeny kolorów w Web-Core](https://github.com/IM-UWr/Web-Core/blob/main/src/styles/global.css).
- Przycisk w nagłówku przełącza jasny / ciemny motyw. Wybór jest pamiętany w przeglądarce.
- Zdjęcia nie są automatycznie sepiowane ani filtrowane.
- Główne wartości kolorów znajdują się na początku `src/styles/global.css`, żeby łatwo aktualizować wygląd wraz ze stroną Instytutu.
- Czcionka Manrope pobierana jest z Google Fonts; bez połączenia internetowego wyświetla się odpowiednik systemowy.

**Aktualizacja istniejącej galerii:** nie nadpisuj katalogów `src/assets/photos/` i `src/content/photos/`. W tej paczce jest też instrukcja `AKTUALIZACJA-PUBLIKACJE.md` oraz osobna paczka aktualizacyjna z samymi zmienionymi plikami kodu. Obsługa zdjęć jest niezmieniona.

## Jak to działa?

- Strona główna ze spisem rozdziałów i okładkami.
- Responsywna siatka miniatur w każdym rozdziale.
- Osobna podstrona każdej fotografii z długim podpisem w Markdown, adresem URL i metadanymi.
- Klawisze `←` / `→`, przyciski i gesty dotykowe do nawigacji w rozdziale.
- Kliknięcie zdjęcia otwiera **oryginalny plik** w nowej karcie.
- **Automatyczne miniatury WebP**: Astro tworzy je podczas `npm run build`; żadnego ręcznego ImageMagick.
- **Automatyczne podpisy Markdown**: po dodaniu nowej fotografii powstaje plik `.md` z przykładową, wyraźnie oznaczoną treścią do poprawienia.
- Automatyczna publikacja na GitHub Pages dzięki GitHub Actions.

## Uruchomienie (Debian)

Zainstaluj Node.js **24 LTS** (albo wersję spełniającą wymóg `>=22.23.4`), np. przez NVM, a następnie w katalogu projektu:

```bash
npm install
npm run dev
```

Otwórz http://localhost:4321/ . Produkcyjny build:

```bash
npm run build
npm run preview
```

## Dodawanie fotografii — tylko JEDEN plik

**1.** Skopiuj JPEG, PNG, WebP, AVIF lub GIF do `src/assets/photos/`, np.:

```text
src/assets/photos/im-007.jpg
```

**2.** To wszystko! Kiedy działa `npm run dev`, galeria zauważy nowe zdjęcie i utworzy automatycznie:

```text
src/content/photos/im-007.md
```

Plik będzie od razu zawierać przykładowy tytuł, neutralny **opis roboczy**, ścieżkę do fotografii, niewypełnione metadane oraz przypisanie do rozdziału `do-opisania`.

Przykładowy wygenerowany opis:

```markdown
---
title: "Fotografia im-007 — do opisania"
chapter: "do-opisania"
order: 9999
image: "../../assets/photos/im-007.jpg"
alt: "Opis alternatywny do uzupełnienia"
date_text: "Data nieustalona"
source: "Do uzupełnienia"
rights: "Status praw do sprawdzenia przed publikacją"
---

**Opis roboczy — wygenerowany automatycznie.** To nie jest zweryfikowany podpis archiwalny.

Tutaj pojawi się jeden z kilku neutralnych tekstów przykładowych.
```

Podpis można spokojnie rozwinąć później; **generator nigdy nie nadpisuje istniejących plików `.md`**. Nie tworzy też nowej wersji, gdy ponownie uruchomisz Astro.

Nowe zdjęcia pojawiają się w rozdziale **Do opisania**. Po rozpoznaniu fotografii zmień w jej pliku `chapter: "do-opisania"` na istniejący rozdział, np. `chapter: "poczatki"` lub `chapter: "spotkania"`. Możesz także dopisać kolejne pola: `people`, `author`, `place`, `source` i `rights`.

Jeśli skopiowałeś zdjęcia, gdy serwer był wyłączony, podpisy powstaną przy następnym `npm run dev` lub `npm run build`. Możesz też uruchomić generator ręcznie:

```bash
npm run sync:photos
```

Generator obsługuje pliki umieszczone **bezpośrednio** w `src/assets/photos/`, bez podfolderów. Każda fotografia powinna mieć unikalną nazwę bez rozszerzenia, np. nie dodawaj równocześnie `im-007.jpg` i `im-007.png`. Obsługiwane formaty: `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, `.gif`. Do archiwalnych skanów TIFF przygotuj najpierw wersję JPEG/PNG do publikacji.

**Ważne przy publikacji:** nowe pliki Markdown powstają na Twoim komputerze, gdy działa Astro/generator. Zatwierdź w Git zarówno `.jpg`, jak i automatycznie wygenerowany `.md`, aby móc później edytować podpis w repozytorium. Jeśli wrzucisz zdjęcie *wyłącznie przez stronę GitHub*, workflow może wytworzyć tymczasowy opis na potrzeby publikacji, ale **nie zapisze go z powrotem w repozytorium**. W takim przypadku uruchom lokalnie `npm run sync:photos`, a następnie dodaj plik `.md` do repozytorium.

**Uwaga archiwalna:** wszystkie automatyczne teksty są jedynie szablonami i nie stanowią informacji historycznych. Przed publikacją właściwego archiwum sprawdź opisy oraz prawa do udostępniania fotografii.

Astro automatycznie tworzy trzy odmiany z **tego samego źródła**:

| Miejsce | Szerokość maks. | Format |
| --- | ---: | --- |
| Siatka miniatur | 520 px | WebP |
| Okładka rozdziału | 840 px | WebP |
| Podgląd na podstronie | 1400 px | WebP |
| Kliknięcie w zdjęcie | Pełny oryginał | Oryginalny plik |

Na stronie głównej jest również wariant obrazu do 1200 px. Mniejsze źródła nie są powiększane. Dla zdjęć powtarzających się w różnych miejscach Astro może współdzielić wygenerowane pliki zależnie od parametrów przetwarzania.

**Ważne:** obrazy w `src/assets/photos/` są przetwarzane przez Astro. Nie przenoś ich do `public/photos/`, bo pliki w `public/` nie podlegają optymalizacji. Ponieważ obrazy mają teraz nowe adresy URL, stare bezpośrednie odnośniki `/photos/...` (z pierwszego startera) przestaną działać. Adresy podstron `/zdjecia/im-001/` pozostają niezmienione.

## Dodawanie rozdziału

Utwórz plik `src/content/chapters/nowy-rozdzial.md`, np.:

```markdown
---
title: "Nowy rozdział"
description: "Krótki opis tematyki rozdziału"
order: 3
cover: "im-007"
---

Wprowadzenie do rozdziału.
```

Pole **`cover`** to identyfikator fotografii (nazwa pliku Markdown **bez** `.md`), a nie ścieżka do zdjęcia. Pole jest opcjonalne: jeśli go nie ma, okładką staje się pierwsze zdjęcie w rozdziale. Rozdziały bez zdjęć są ukryte na stronie głównej. `order` ustawia kolejność wyświetlania.

## Publikacje PDF — nowy moduł

Podstrona **`/publikacje/`** udostępnia prostą listę artykułów: tytuł jako link do PDF (otwiera się w nowej karcie), autorzy, dane czasopisma i ewentualne uwagi. Jej wygląd pasuje do motywu Instytutu Matematycznego. **Obsługa zdjęć, miniatur i ich podpisów pozostała bez zmian.**

### Dodawanie publikacji

**1.** Skopiuj plik PDF do katalogu:

```text
public/pdfs/artykul-003.pdf
```

**2.** Gdy działa `npm run dev`, skrypt sam utworzy:

```text
src/content/publications/artykul-003.md
```

Przykładowa zawartość:

```markdown
---
title: "Artykuł artykul-003 — do opisania"
file: "artykul-003.pdf"
authors: "Do uzupełnienia"
journal: "Do uzupełnienia"
order: 9999
# year: ""
# volume: ""
# issue: ""
# pages: ""
# doi: ""
---

**Opis roboczy — wygenerowany automatycznie.** To nie jest zweryfikowany opis bibliograficzny.

Tutaj pojawi się jeden z kilku neutralnych szablonów tekstu.
```

**3.** W dowolnym momencie popraw metadane, np.:

```markdown
---
title: "Wybrany tytuł artykułu"
file: "artykul-003.pdf"
authors: "Jan Kowalski, Anna Nowak"
journal: "Przykładowe Czasopismo Matematyczne"
year: "1987"
volume: "12"
issue: "2"
pages: "45-67"
order: 10
---
```

Wszystkie powyższe dane są **fikcyjne**, podane tylko jako przykład wypełnienia pól. Pola `year`, `volume`, `issue`, `pages`, `doi` i `note` są opcjonalne. Pole `order` określa kolejność, a przy jednakowym numerze publikacje są sortowane po tytule. Treść pod frontmatter może służyć jako prywatna notatka robocza; sama lista wyświetla metadane z frontmatter. Jeśli chcesz umieścić krótką adnotację na stronie, dopisz w frontmatter `note: "..."`.

**Skrypt nigdy nie nadpisuje istniejących plików `.md`.** Uruchamia się przy `npm run dev` i `npm run build`, obserwuje nowe pliki podczas pracy serwera. Możesz go też wywołać ręcznie:

```bash
npm run sync:publications
```

Działa dla plików `.pdf` (również `.PDF`) umieszczonych **bezpośrednio** w `public/pdfs/`, bez podfolderów. Stosuj unikalne nazwy bez rozszerzenia; `artykul.pdf` i `artykul.PDF` wygenerują tę samą nazwę `.md`. Pliki PDF nie są modyfikowane ani konwertowane. W przeciwieństwie do zdjęć są publikowane wprost z katalogu `public/`.

**Ważne przy GitHub Pages:** nowe opisy tworzone podczas zdalnego buildu nie trafiają automatycznie z powrotem do repozytorium. Aby móc je edytować i zachować, po skopiowaniu plików PDF uruchom lokalnie `npm run sync:publications` i dodaj do commita zarówno pliki `.pdf`, jak i odpowiadające im `.md`.

Upewnij się, że masz prawa do publicznego udostępniania poszczególnych plików PDF; generator nie sprawdza licencji.

Testy modułu publikacji:

```bash
npm run test:publications
```

## Publikacja na GitHub Pages

1. Utwórz repozytorium, np. `archiwum-im-uwr`.
2. Skopiuj do repozytorium **zawartość folderu projektu** i wypchnij na gałąź `main`.
3. W **Settings → Pages → Build and deployment → Source** wybierz **GitHub Actions**.
4. Załączony workflow `.github/workflows/deploy.yml` uruchomi `npm install` i `npm run build` na Node.js 24, a następnie opublikuje folder `dist/`.

Adres strony będzie miał postać `https://LOGIN.github.io/archiwum-im-uwr/`. Konfiguracja wykrywa nazwę repozytorium i uwzględnia podkatalog GitHub Pages.

## Miejsce na dysku

GitHub Pages ma ograniczenia rozmiaru opublikowanej strony. Warto monitorować nie tylko rozmiar folderu z oryginalnymi zdjęciami, ale też folder **`dist/`**, bo zawiera oryginały i obrazy wygenerowane przez Astro:

```bash
du -sh src/assets/photos dist
```

Przy dodawaniu fotografii zachowuj oryginalne skany w osobnym archiwum, jeśli mają wartość konserwatorską. Wersja na stronę może być JPEG-em odpowiednim do publikacji. Sprawdź prawa i zgody na publikację.

## Pliki i struktura

```text
archiwum-im-uwr/
├── public/
│   └── pdfs/                  # pliki PDF udostępniane bez zmian
├── src/
│   ├── assets/photos/        # zdjęcia (bez zmian)
│   ├── content/photos/       # podpisy fotografii (bez zmian)
│   ├── content/chapters/     # rozdziały fotograficzne (bez zmian)
│   ├── content/publications/ # automatyczne metadane PDF
│   ├── content.config.ts
│   ├── pages/publikacje.astro
│   ├── layouts/
│   └── styles/
├── scripts/auto-publications.mjs
├── scripts/auto-descriptions.mjs # istnieje bez zmian
├── tests/auto-publications.test.mjs
├── tests/auto-descriptions.test.mjs
├── .github/workflows/deploy.yml
└── astro.config.mjs
```

Oficjalna dokumentacja: [Astro images](https://docs.astro.build/en/guides/images/), [Content collections](https://docs.astro.build/en/guides/content-collections/), [GitHub Pages](https://docs.astro.build/en/guides/deploy/github/).

## Test generatora

```bash
npm run test:captions
```

Testy sprawdzają automatyczne tworzenie opisów, obsługę nowych zdjęć przy działającym serwerze i brak nadpisywania poprawionych plików.
