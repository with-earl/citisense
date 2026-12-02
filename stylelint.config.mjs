// CSS guardrails (design-audit §13.2). `npm run lint:css` must pass and covers
// files already on the design system. `npm run lint:css:all` reports what the
// rest of the codebase still needs; files move into the strict list as they migrate.
export default {
  rules: {
    // Colours, shadows and radii come from tokens.css only.
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla'],
    // Four weights only (§9.2).
    'declaration-property-value-allowed-list': {
      'font-weight': ['/^(400|500|600|700|inherit|normal)$/'],
    },
    // 100vh is taller than the visible area on phones; never remove focus outlines.
    'declaration-property-value-disallowed-list': {
      '/^(min-|max-)?height$/': ['/100vh/'],
      outline: ['none', '0'],
    },
    'declaration-no-important': true,
  },
  overrides: [
    {
      files: ['src/styles/tokens.css'],
      rules: { 'color-no-hex': null, 'function-disallowed-list': null },
    },
  ],
};
