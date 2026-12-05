import { defineConfig } from 'astro/config';

// PLACEHOLDER domain. Set the real one at go-public (see README).
export default defineConfig({
  site: 'https://example.com',
  trailingSlash: 'never',
  build: { format: 'file' },
});
