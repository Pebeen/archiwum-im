import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { EventEmitter } from 'node:events';
import {
  autoPublicationsIntegration,
  createMissingPublicationDescription,
  syncMissingPublicationDescriptions,
} from '../scripts/auto-publications.mjs';

async function withWorkspace(run) {
  const root = await mkdtemp(join(tmpdir(), 'archiwum-publikacje-'));
  const pdfs = join(root, 'public/pdfs');
  const metadata = join(root, 'src/content/publications');
  await mkdir(pdfs, { recursive: true });
  await mkdir(metadata, { recursive: true });
  try { await run({ root, pdfs, metadata }); }
  finally { await rm(root, { recursive: true, force: true }); }
}

test('nowy PDF automatycznie tworzy plik Markdown z metadanymi', async () => {
  await withWorkspace(async ({ root, pdfs, metadata }) => {
    await writeFile(join(pdfs, 'artykul-003.pdf'), '%PDF test');
    await writeFile(join(pdfs, 'notatki.txt'), 'ignore');
    const created = await syncMissingPublicationDescriptions(root);
    assert.equal(created.length, 1);
    const text = await readFile(join(metadata, 'artykul-003.md'), 'utf8');
    assert.match(text, /^title: "Artyku\u0142 artykul-003 \u2014 do opisania"/m);
    assert.match(text, /^file: "artykul-003\.pdf"/m);
    assert.match(text, /^authors: "Do uzupe\u0142nienia"/m);
    assert.match(text, /^journal: "Do uzupe\u0142nienia"/m);
    assert.match(text, /order: 9999/);
    assert.match(text, /Opis roboczy/);
  });
});

test('nie nadpisuje recznie zmodyfikowanych opisow', async () => {
  await withWorkspace(async ({ root, pdfs, metadata }) => {
    const target = join(metadata, 'artykul-004.md');
    await writeFile(join(pdfs, 'artykul-004.pdf'), '%PDF test');
    await writeFile(target, 'Moje poprawione metadane.\n');
    const created = await syncMissingPublicationDescriptions(root);
    assert.deepEqual(created, []);
    assert.equal(await readFile(target, 'utf8'), 'Moje poprawione metadane.\n');
  });
});

test('wspiera nazwy ze spacjami i rozszerzenie .PDF; wielokrotny sync jest bezpieczny', async () => {
  await withWorkspace(async ({ root, pdfs, metadata }) => {
    await writeFile(join(pdfs, 'Praca 2020.PDF'), '%PDF test');
    await writeFile(join(pdfs, '.hidden.pdf'), '%PDF test');
    await writeFile(join(pdfs, 'tmp.pdf.backup'), 'ignore');
    await mkdir(join(pdfs, 'nested'));
    await writeFile(join(pdfs, 'nested', 'extra.pdf'), 'ignore');
    assert.equal((await syncMissingPublicationDescriptions(root)).length, 1);
    const target = join(metadata, 'Praca 2020.md');
    const first = await readFile(target, 'utf8');
    assert.match(first, /file: "Praca 2020\.PDF"/);
    assert.deepEqual(await syncMissingPublicationDescriptions(root), []);
    assert.equal(await readFile(target, 'utf8'), first);
    assert.deepEqual(await readdir(metadata), ['Praca 2020.md']);
  });
});

test('watcher Astro tworzy metadane na zywo po dodaniu PDF', async () => {
  await withWorkspace(async ({ root, pdfs, metadata }) => {
    const hooks = autoPublicationsIntegration(root).hooks;
    const logger = { info() {}, error(message) { throw new Error(message); } };
    await hooks['astro:config:setup']({ logger });
    const watcher = new EventEmitter();
    watcher.add = (path) => { assert.equal(path, pdfs); };
    let refreshes = 0;
    const messages = [];
    hooks['astro:server:setup']({
      server: { watcher, ws: { send(msg) { messages.push(msg); } } },
      logger,
      async refreshContent() { refreshes++; },
    });
    const path = join(pdfs, 'nowy-artykul.pdf');
    await writeFile(path, '%PDF test');
    const callbacks = watcher.listeners('add');
    assert.equal(callbacks.length, 1);
    await callbacks[0](path);
    assert.match(await readFile(join(metadata, 'nowy-artykul.md'), 'utf8'), /nowy-artykul\.pdf/);
    assert.equal(refreshes, 1);
    assert.deepEqual(messages, [{ type: 'full-reload' }]);
  });
});

test('odrzuca sciezki poza glownym katalogiem PDF', async () => {
  await withWorkspace(async ({ root, pdfs }) => {
    const path = join(root, 'public/other.pdf');
    await writeFile(path, '%PDF test');
    assert.equal(await createMissingPublicationDescription(path, root), null);
    const nested = join(pdfs, 'otherfolder', 'nested.pdf');
    await mkdir(join(pdfs, 'otherfolder'));
    await writeFile(nested, '%PDF test');
    assert.equal(await createMissingPublicationDescription(nested, root), null);
  });
});
