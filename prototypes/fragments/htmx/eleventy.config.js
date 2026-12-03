// Builds static HTML fragments from Payload at deploy time. On Netlify a
// Payload afterChange hook would call a build hook so fragments rebuild when
// editors publish.
export default function eleventyConfig(config) {
  // Serve htmx from this site so the PHP shell can load it for client-side
  // stitching (FRAGMENT_MODE=client).
  config.addPassthroughCopy({ 'node_modules/htmx.org/dist/htmx.min.js': 'js/htmx.min.js' });

  return {
    dir: { input: 'src', output: '_site' },
    htmlTemplateEngine: 'njk',
  };
}
