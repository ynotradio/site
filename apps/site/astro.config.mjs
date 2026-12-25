import { fileURLToPath } from 'node:url';
import netlify from '@astrojs/netlify';
import { defineConfig } from 'astro/config';
import { checkLaunch } from './src/lib/launchCheck.ts';

checkLaunch(process.env);

const repo = (path) => fileURLToPath(new URL(`../../${path}`, import.meta.url));

export default defineConfig({
  output: 'server',
  adapter: netlify(),
  vite: {
    // payload.config.ts pulls in admin field components, which are .tsx files.
    oxc: { jsx: { runtime: 'automatic' } },
    resolve: { alias: { '@payload-config': repo('payload.config.ts'), '@repo': repo('.') } },
    server: { fs: { allow: [repo('.')] } },
  },
});
