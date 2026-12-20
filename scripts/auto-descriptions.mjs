/**
 * Automatyczne opisy dla nowych fotografii.
 * - generuje tylko brakujace pliki .md
 * - nie modyfikuje podpisow, ktore juz istnieja
 * - dziala podczas startu, budowania i przy dodaniu fotografii w `astro dev`
 *
 * Nie wymaga dodatkowych bibliotek NPM.
 */
import { randomInt } from 'node:crypto';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { dirname, extname, join, parse, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROJECT_ROOT = fileURLToPath(new URL('../', import.meta.url));
const SUPPORTED_FORMATS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);

const SAMPLE_TEXTS = [
  'W tym miejscu można opisać osoby widoczne na fotografii, okoliczności spotkania oraz przybliżoną datę. Jeśli szczegóły nie są potwierdzone, warto zaznaczyć to wprost.',
  'Tutaj można zapisać historię zdjęcia: gdzie powstało, kto je wykonał i co wiadomo o sfotografowanym wydarzeniu. Brakujące informacje można uzupełnić później.',
  'To miejsce na wspomnienia i informacje archiwalne. Można wymienić rozpoznane osoby, opisać miejsce oraz wskazać źródło fotografii.',
  'Warto uzupełnić opis o kontekst historyczny i nazwiska występujących na fotografii osób. Datę i autorstwo należy wpisać dopiero po ich sprawdzeniu.',
];

function dirs(rootDir) {
  return {
    photosDir: join(rootDir, 'src', 'assets', 'photos'),
    captionsDir: join(rootDir, 'src', 'content', 'photos'),
  };
}

export function isSupportedPhoto(photoPath) {
  return SUPPORTED_FORMATS.has(extname(photoPath).toLowerCase());
}

/** Zwraca sciezke nowego pliku .md lub null, gdy opis istnieje. */
export async function createMissingDescription(photoPath, rootDir = PROJECT_ROOT) {
  const { photosDir, captionsDir } = dirs(rootDir);
  const fullPath = resolve(photoPath);
  // W tej wersji fotografii szukamy tylko bezposrednio w src/assets/photos/.
  if (dirname(fullPath) !== resolve(photosDir) || !isSupportedPhoto(fullPath)) return null;

  const { name, base } = parse(fullPath);
  if (name.startsWith('.')) return null;
  await mkdir(captionsDir, { recursive: true });
  const captionPath = join(captionsDir, `${name}.md`);
  const imagePath = relative(captionsDir, fullPath).split(sep).join('/');
  const title = `Fotografia ${name} — do opisania`;
  const body = SAMPLE_TEXTS[randomInt(SAMPLE_TEXTS.length)];

  const markdown = `---
title: ${JSON.stringify(title)}
chapter: "do-opisania"
order: 9999
image: ${JSON.stringify(imagePath)}
alt: "Opis alternatywny do uzupełnienia"
date_text: "Data nieustalona"
source: "Do uzupełnienia"
rights: "Status praw do sprawdzenia przed publikacją"
---

**Opis roboczy — wygenerowany automatycznie.** To nie jest zweryfikowany podpis archiwalny.

${body}

<!-- Plik zdjęcia: ${base}. Uzupełnij informacje powyżej i w razie potrzeby zmień chapter. -->
`;

  try {
    // 'wx' oznacza: utworz tylko, jesli plik jeszcze NIE istnieje.
    // To zabezpiecza wszystkie recznie poprawione opisy przed nadpisaniem.
    await writeFile(captionPath, markdown, { encoding: 'utf8', flag: 'wx' });
    return captionPath;
  } catch (error) {
    if (error?.code === 'EEXIST') return null;
    throw error;
  }
}

export async function syncMissingDescriptions(rootDir = PROJECT_ROOT) {
  const { photosDir } = dirs(rootDir);
  await mkdir(photosDir, { recursive: true });
  const files = await readdir(photosDir, { withFileTypes: true });
  const created = [];
  for (const file of files) {
    if (!file.isFile()) continue;
    const caption = await createMissingDescription(join(photosDir, file.name), rootDir);
    if (caption) created.push(caption);
  }
  return created;
}

export function autoDescriptionsIntegration(rootDir = PROJECT_ROOT) {
  return {
    name: 'im-uwr-auto-descriptions',
    hooks: {
      'astro:config:setup': async ({ logger }) => {
        const created = await syncMissingDescriptions(rootDir);
        for (const file of created) logger.info(`Utworzono podpis: ${relative(rootDir, file)}`);
      },
      'astro:server:setup': ({ server, logger, refreshContent }) => {
        const { photosDir } = dirs(rootDir);
        server.watcher.add(photosDir);
        server.watcher.on('add', async (path) => {
          try {
            const created = await createMissingDescription(path, rootDir);
            if (!created) return;
            logger.info(`Utworzono podpis: ${relative(rootDir, created)}`);
            // Odswiez kolekcje Markdown oraz podstrony w uruchomionym Astro.
            await refreshContent({});
            server.ws.send({ type: 'full-reload' });
          } catch (error) {
            logger.error(`Nie udało się wygenerować podpisu dla ${path}: ${error.message}`);
          }
        });
      },
    },
  };
}

// Reczne uruchomienie dla juz skopiowanych fotografii: npm run sync:photos
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const created = await syncMissingDescriptions();
    if (created.length === 0) console.log('Wszystkie fotografie mają już pliki Markdown.');
    else for (const file of created) console.log(`Utworzono: ${relative(PROJECT_ROOT, file)}`);
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}
