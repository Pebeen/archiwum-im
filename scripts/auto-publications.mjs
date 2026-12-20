/**
 * Automatyczne metadane Markdown dla nowych plikow PDF.
 * - katalog public/pdfs/ -> src/content/publications/
 * - istniejace pliki .md nigdy nie sa nadpisywane
 * - synchronizacja przy starcie dev/build, watcher w dev, recznie przez npm
 * - bez dodatkowych zaleznosci npm
 */
import { randomInt } from 'node:crypto';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { dirname, extname, join, parse, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROJECT_ROOT = fileURLToPath(new URL('../', import.meta.url));

const SAMPLE_TEXTS = [
  'Opis roboczy. Tu mozna dopisac informacje o artykule, a nastepnie zweryfikowac dane bibliograficzne.',
  'Miejsce na uwagi dotyczace publikacji, jej pochodzenia i ewentualnego kontekstu historycznego.',
  'Po sprawdzeniu pliku PDF uzupelnij tytul, autorow, czasopismo oraz rok, tom, numer i strony.',
];

function paths(rootDir) {
  return {
    pdfsDir: join(rootDir, 'public', 'pdfs'),
    descriptionsDir: join(rootDir, 'src', 'content', 'publications'),
  };
}

export function isSupportedPublication(filePath) {
  return extname(filePath).toLowerCase() === '.pdf';
}

/** Tworzy metadane nowego PDF albo zwraca null, jesli juz istnieja. */
export async function createMissingPublicationDescription(pdfPath, rootDir = PROJECT_ROOT) {
  const { pdfsDir, descriptionsDir } = paths(rootDir);
  const fullPath = resolve(pdfPath);
  // PDF-y przechowujemy bezposrednio w public/pdfs/, bez podfolderow.
  if (dirname(fullPath) !== resolve(pdfsDir) || !isSupportedPublication(fullPath)) return null;

  const { name, base } = parse(fullPath);
  if (name.startsWith('.')) return null;
  await mkdir(descriptionsDir, { recursive: true });
  const markdownPath = join(descriptionsDir, `${name}.md`);
  const title = `Artyku\u0142 ${name} \u2014 do opisania`;
  const note = SAMPLE_TEXTS[randomInt(SAMPLE_TEXTS.length)];

  // JSON.stringify() bezpiecznie cytuje tytuly i nazwy plikow w YAML frontmatter.
  const markdown = `---
title: ${JSON.stringify(title)}
file: ${JSON.stringify(base)}
authors: "Do uzupe\u0142nienia"
journal: "Do uzupe\u0142nienia"
order: 9999
# year: ""
# volume: ""
# issue: ""
# pages: ""
# doi: ""
---

**Opis roboczy \u2014 wygenerowany automatycznie.** To nie jest zweryfikowany opis bibliograficzny.

${note}

<!-- Mozesz uzupelnic metadane powyzej. Uwagi w tej czesci Markdown pozostana zapisane w pliku. -->
`;

  try {
    // wx: nie dotykaj recznie edytowanych, istniejacych plikow.
    await writeFile(markdownPath, markdown, { encoding: 'utf8', flag: 'wx' });
    return markdownPath;
  } catch (error) {
    if (error?.code === 'EEXIST') return null;
    throw error;
  }
}

export async function syncMissingPublicationDescriptions(rootDir = PROJECT_ROOT) {
  const { pdfsDir } = paths(rootDir);
  await mkdir(pdfsDir, { recursive: true });
  const files = await readdir(pdfsDir, { withFileTypes: true });
  const created = [];
  for (const file of files) {
    if (!file.isFile()) continue;
    const result = await createMissingPublicationDescription(join(pdfsDir, file.name), rootDir);
    if (result) created.push(result);
  }
  return created;
}

export function autoPublicationsIntegration(rootDir = PROJECT_ROOT) {
  return {
    name: 'im-uwr-auto-publications',
    hooks: {
      'astro:config:setup': async ({ logger }) => {
        const created = await syncMissingPublicationDescriptions(rootDir);
        for (const file of created) logger.info(`Utworzono opis PDF: ${relative(rootDir, file)}`);
      },
      'astro:server:setup': ({ server, logger, refreshContent }) => {
        const { pdfsDir } = paths(rootDir);
        server.watcher.add(pdfsDir);
        server.watcher.on('add', async (path) => {
          try {
            const created = await createMissingPublicationDescription(path, rootDir);
            if (!created) return;
            logger.info(`Utworzono opis PDF: ${relative(rootDir, created)}`);
            await refreshContent({});
            server.ws.send({ type: 'full-reload' });
          } catch (error) {
            logger.error(`Nie mozna utworzyc opisu PDF (${path}): ${error.message}`);
          }
        });
      },
    },
  };
}

// npm run sync:publications
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const created = await syncMissingPublicationDescriptions();
    if (created.length === 0) console.log('Wszystkie pliki PDF maja juz opisy Markdown.');
    else for (const file of created) console.log(`Utworzono: ${relative(PROJECT_ROOT, file)}`);
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}
