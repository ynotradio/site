import astro from 'eslint-plugin-astro';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/', '.astro/', '.netlify/', 'storybook-static/'] },
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  ...astro.configs['jsx-a11y-recommended'],
  {
    files: ['src/**'],
    ignores: ['src/content/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['payload', '@payload-config'].map((name) => ({
            name,
            message: 'Add a query to src/content instead.',
          })),
          patterns: [
            {
              group: ['**/content/client'],
              message: 'Only src/content may query Payload directly.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/content/**'],
    ignores: ['src/content/client.ts', 'src/content/client.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'payload', importNames: ['getPayload'] },
            { name: '@payload-config' },
          ].map((path) => ({ ...path, message: 'Use payloadClient(), which leaves out drafts.' })),
        },
      ],
    },
  },
  {
    files: ['src/components/**'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/content/*'],
              allowTypeImports: true,
              message: 'Components only take props. Fetch in src/pages or src/layouts.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/content/**', 'src/lib/**', 'src/scripts/**'],
    ignores: ['src/lib/story.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['astro', 'astro/*', 'astro:*', '@astrojs/*', '@netlify/*', '**/*.astro'],
              message: 'Keep this folder free of Astro and Netlify, so either can be replaced.',
            },
          ],
        },
      ],
    },
  },
);
