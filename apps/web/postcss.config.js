/**
 * PostCSS config for Tailwind CSS v4
 *
 * Tailwind v4 uses a single plugin (@tailwindcss/postcss) that handles
 * both CSS transformation AND vendor prefix insertion.
 * Tailwind v3 required two plugins (tailwindcss + autoprefixer) — that's
 * no longer needed in v4.
 *
 * Next.js automatically picks up this file by convention.
 */

module.exports = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};
