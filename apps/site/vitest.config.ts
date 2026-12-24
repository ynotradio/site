import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const repo = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));

export default defineConfig({
  resolve: { alias: { '@payload-config': repo('payload.config.ts'), '@repo': repo('.') } },
  test: { include: ['src/**/*.test.ts'], restoreMocks: true, unstubEnvs: true },
});
