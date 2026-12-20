import type { CollectionEntry } from 'astro:content';

// The BASE_URL prefix allows GitHub Pages to serve the site from /repository/.
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const suffix = path.startsWith('/') ? path : `/${path}`;
  return `${base}${suffix}`;
}

export function sortChapters(chapters: CollectionEntry<'chapters'>[]) {
  return [...chapters].sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id, 'pl'));
}

export function sortPhotos(photos: CollectionEntry<'photos'>[]) {
  return [...photos].sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id, 'pl'));
}

export function photoHref(id: string) {
  return withBase(`/zdjecia/${id}/`);
}

export function chapterHref(id: string) {
  return withBase(`/rozdzialy/${id}/`);
}
