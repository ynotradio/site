const list = (files) => files.join(' ');

// lint-staged runs these from apps/site. ESLint is called by path because the
// yarn script's PATH finds the root's older version first.
export default {
  '*.astro': (files) => `node_modules/.bin/eslint --fix --max-warnings=0 ${list(files)}`,
  '*.{ts,mjs}': (files) => [
    `prettier --write ${list(files)}`,
    `node_modules/.bin/eslint --fix --max-warnings=0 ${list(files)}`,
  ],
  '*.{json,md}': (files) => `prettier --write ${list(files)}`,
};
