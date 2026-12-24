import type { StorybookConfig } from '@storybook-astro/framework';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.ts'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: { name: '@storybook-astro/framework', options: {} },
  viteFinal: (viteConfig) => {
    // Vite scans every page for browser dependencies. Payload only runs on the server.
    viteConfig.optimizeDeps ??= {};
    viteConfig.optimizeDeps.exclude = [...(viteConfig.optimizeDeps.exclude ?? []), 'payload'];
    return viteConfig;
  },
};

export default config;
