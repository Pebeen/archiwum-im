import { defineConfig } from 'astro/config';
import { autoDescriptionsIntegration } from './scripts/auto-descriptions.mjs';
import { autoPublicationsIntegration } from './scripts/auto-publications.mjs';

// GitHub Pages: github.com/OWNER/REPO -> https://OWNER.github.io/REPO/
// For local development, the application uses the root path '/'.
const [owner, repo] = (process.env.GITHUB_REPOSITORY || '').split('/');
const isProjectPage = Boolean(owner && repo && repo !== `${owner}.github.io`);

export default defineConfig({
  output: 'static',
  integrations: [autoDescriptionsIntegration(), autoPublicationsIntegration()],
  site: 'http://Pebeen.github.io',
  base: '/archwium-im-uwr',
  trailingSlash: 'always',
});
