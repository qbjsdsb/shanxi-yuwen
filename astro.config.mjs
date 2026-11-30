import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://qbjsdsb.github.io',
  base: '/shanxi-yuwen',
  trailingSlash: 'always',
  markdown: {
    shikiConfig: {
      theme: 'github-light',
      wrap: true,
    },
  },
});
