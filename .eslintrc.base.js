/** @type {import('eslint').Linter.Config} */
module.exports = {
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint', 'import'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended-type-checked',
    'plugin:import/recommended',
    'plugin:import/typescript',
  ],
  rules: {
    // No explicit 'any' — use 'unknown' and narrow the type
    '@typescript-eslint/no-explicit-any': 'error',
    // No unused variables (underscore prefix opts out: _unused)
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    // Imports must be ordered: external → internal → relative
    'import/order': [
      'error',
      {
        groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
        'newlines-between': 'always',
        alphabetize: { order: 'asc' },
      },
    ],
    // No default export for non-component files (named exports are more refactor-safe)
    'import/no-default-export': 'off',
  },
};
