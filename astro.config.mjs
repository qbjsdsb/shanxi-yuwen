import { defineConfig } from 'astro/config';
import remarkInteractiveCharts from './src/lib/remark-interactive-charts.mjs';

export default defineConfig({
  site: 'https://qbjsdsb.github.io',
  base: '/shanxi-yuwen',
  trailingSlash: 'always',
  markdown: {
    remarkPlugins: [remarkInteractiveCharts],
    shikiConfig: {
      theme: 'github-light',
      wrap: true,
    },
  },
});
