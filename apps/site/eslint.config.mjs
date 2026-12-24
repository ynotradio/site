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
            message:
              'The Local API skips access control. Add a query to src/content that filters to published content.',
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
);
