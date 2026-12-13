import tseslint from 'typescript-eslint';

/* Typed modules are linted strictly. The engine and the portal script are the original code being
   split into modules (see docs/architecture.md); they are left out until each part moves. */
export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'public/**',
      'tools/**',
      'src/game/engine.js',
      'src/admin/main.js',
      'src/cloud/cloud.js',
      'src/game/data/**',
      'test-results/**',
      'playwright-report/**'
    ]
  },
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error'
    }
  }
);
