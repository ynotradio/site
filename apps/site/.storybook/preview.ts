import type { Preview } from '@storybook-astro/framework';
import '../src/styles';

const preview = {
  parameters: { a11y: { test: 'error' } },
} as unknown as Preview;

export default preview;
