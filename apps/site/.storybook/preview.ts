import type { Preview } from '@storybook-astro/framework';
import '../src/styles';

const preview = {
  parameters: { a11y: { test: 'error' } },
  // The shell sits on the page's black body, and page content on the white container.
  beforeEach: ({ title }: { title: string }) => {
    document.body.style.background = title.startsWith('Shell/') ? '' : 'white';
  },
} as unknown as Preview;

export default preview;
