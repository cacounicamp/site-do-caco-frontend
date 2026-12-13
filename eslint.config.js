import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import { readdirSync } from 'node:fs';

const features = readdirSync(new URL('./src/features', import.meta.url));

const restrictImports = (files, regex, message) => ({
  files,
  rules: {
    'no-restricted-imports': ['error', { patterns: [{ regex, message }] }],
  },
});

// Fronteiras entre pastas: app -> features -> shared/config
const boundaries = [
  // Uma feature só importa outra pelo index dela (@/features/nome)
  ...features.map((feature) =>
    restrictImports(
      [`src/features/${feature}/**/*.{js,jsx,ts,tsx}`],
      `^(@/features/(?!${feature}/)[^/]+/|(\\.\\./)+(${features.filter((f) => f !== feature).join('|')})/|@/app/)`,
      'Não importe arquivos internos de outra feature nem de app. Use o index da feature ou mova o código para shared.',
    ),
  ),
  restrictImports(
    ['src/{shared,config}/**/*.{js,jsx,ts,tsx}'],
    '^@/(features|app)/',
    'shared e config não podem depender de features nem de app.',
  ),
];

export default defineConfig([
  // api.ts é gerado a partir do backend
  globalIgnores(['dist', 'src/shared/types/api.ts']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [js.configs.recommended, reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', ignoreRestSiblings: true }],
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
    rules: {
      // Como no bloco de .js: tirar uma chave com `...rest` não é variável sem uso
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  // Componentes em TypeScript seguem a mesma regra de recarga dos .jsx
  { files: ['**/*.tsx'], extends: [reactRefresh.configs.vite] },
  ...boundaries,
]);
