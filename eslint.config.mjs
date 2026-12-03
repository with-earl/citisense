import nextPlugin from '@next/eslint-plugin-next';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';

export default [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'out/**',
      'build/**',
      'coverage/**',
      'dist/**',
    ],
  },
  {
    files: ['app/**/*.{js,jsx}', 'src/**/*.{js,jsx}'],
    plugins: {
      '@next/next': nextPlugin,
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
    },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        console: 'readonly',
        document: 'readonly',
        localStorage: 'readonly',
        navigator: 'readonly',
        process: 'readonly',
        window: 'readonly',
      },
    },
    settings: {
      next: {
        rootDir: '.',
      },
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
      ...reactHooks.configs.recommended.rules,
      'react-hooks/purity': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/static-components': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
      'jsx-a11y/anchor-is-valid': 'warn',
      'jsx-a11y/click-events-have-key-events': 'warn',
      'jsx-a11y/no-static-element-interactions': 'warn',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      'no-unused-vars': 'off',
      // Update state optimistically instead of reloading the page (design-audit §13.2).
      'no-restricted-syntax': ['error', {
        selector: "CallExpression[callee.property.name='reload'][callee.object.property.name='location']",
        message: 'Do not reload the page; update local state and roll back on error.',
      }],
      // One icon per concept: import from the registry, not the icon library.
      'no-restricted-imports': ['error', {
        paths: [{
          name: '@phosphor-icons/react',
          message: 'Import icon concepts from @/components/ui/icons.js (design-audit §9.9).',
        }],
      }],
    },
  },
  {
    files: ['src/components/ui/icons.js'],
    rules: { 'no-restricted-imports': 'off' },
  },
];
