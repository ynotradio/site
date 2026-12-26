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
);
