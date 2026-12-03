import node from '@astrojs/node';
import { defineConfig } from 'astro/config';

// Server-rendered so every request reads current data from Payload.
// For Netlify, swap the adapter for `@astrojs/netlify`; nothing else changes.
export default defineConfig({
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  vite: {
    // Allow importing the view-model shared with the 11ty prototype.
    server: { fs: { allow: ['..'] } },
  },
});
