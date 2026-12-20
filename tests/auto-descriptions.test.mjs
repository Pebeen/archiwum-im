import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { EventEmitter } from 'node:events';
import {
  autoDescriptionsIntegration,
  createMissingDescription,
  syncMissingDescriptions,
} from '../scripts/auto-descriptions.mjs';

async function withWorkspace(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'archiwum-im-')); 
  const photos = join(dir, 'src/assets/photos');
  const captions = join(dir, 'src/content/photos');
  await mkdir(photos, { recursive: true });
  await mkdir(captions, { recursive: true });
  try { await fn({ dir, photos, captions }); }
  finally { await rm(dir, { recursive: true, force: true }); }
}

test('tworzy podpis tylko dla zdjęcia, z poprawną ścieżką Astro', async () => {
  await withWorkspace(async ({ dir, photos, captions }) => {
    await writeFile(join(photos, 'im-007.jpg'), 'dummy');
    await writeFile(join(photos, 'notatka.txt'), 'skip');
    const created = await syncMissingDescriptions(dir);
    assert.equal(created.length, 1);
    const text = await readFile(join(captions, 'im-007.md'), 'utf8');
    assert.match(text, /chapter: "do-opisania"/);
    assert.match(text, /image: "\.\.\/\.\.\/assets\/photos\/im-007\.jpg"/);
    assert.match(text, /Opis roboczy/);
    assert.match(text, /title: "Fotografia im-007 — do opisania"/);
  });
});

test('nie nadpisuje ręcznie uzupełnionego opisu', async () => {
  await withWorkspace(async ({ dir, photos, captions }) => {
    await writeFile(join(photos, 'im-008.png'), 'dummy');
    const existing = join(captions, 'im-008.md');
    await writeFile(existing, 'Ręcznie poprawiony podpis.\n');
    const result = await syncMissingDescriptions(dir);
    assert.deepEqual(result, []);
    assert.equal(await readFile(existing, 'utf8'), 'Ręcznie poprawiony podpis.\n');
  });
});

test('ponowne uruchomienie nie zmienia podpisów i ignoruje inne formaty', async () => {
  await withWorkspace(async ({ dir, photos, captions }) => {
    await writeFile(join(photos, 'im-009.JPEG'), 'dummy');
    await writeFile(join(photos, 'im-010.tiff'), 'dummy');
    assert.equal((await syncMissingDescriptions(dir)).length, 1);
    const caption = join(captions, 'im-009.md');
    const before = await readFile(caption, 'utf8');
    assert.deepEqual(await syncMissingDescriptions(dir), []);
    assert.equal(await readFile(caption, 'utf8'), before);
    assert.deepEqual(await readdir(captions), ['im-009.md']);
  });
});

test('watcher w Astro tworzy opis przy dodaniu zdjęcia podczas dev', async () => {
  await withWorkspace(async ({ dir, photos, captions }) => {
    const hooks = autoDescriptionsIntegration(dir).hooks;
    const logs = [];
    const logger = { info(message) { logs.push(message); }, error(message) { throw new Error(message); } };
    await hooks['astro:config:setup']({ logger });
    const watcher = new EventEmitter();
    watcher.add = (path) => { assert.equal(path, photos); };
    const messages = [];
    let refreshes = 0;
    hooks['astro:server:setup']({
      server: { watcher, ws: { send(message) { messages.push(message); } } },
      logger,
      async refreshContent() { refreshes++; },
    });
    const imagePath = join(photos, 'im-011.webp');
    await writeFile(imagePath, 'dummy');
    const callbacks = watcher.listeners('add');
    assert.equal(callbacks.length, 1);
    await callbacks[0](imagePath);
    const result = await readFile(join(captions, 'im-011.md'), 'utf8');
    assert.match(result, /im-011\.webp/);
    assert.equal(refreshes, 1);
    assert.deepEqual(messages, [{ type: 'full-reload' }]);
  });
});
