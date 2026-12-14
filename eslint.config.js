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

// Controles com a aparência do navegador: existe um componente do kit para cada um
const nativeUi = (selector, message) => ({ selector, message: `${message} Veja "Kit de interface" no README.` });
const NATIVE_UI = [
  nativeUi('JSXOpeningElement[name.name=/^(select|datalist)$/]', 'Use Select ou Combobox de shared/ui.'),
  nativeUi(
    "JSXOpeningElement[name.name=/^(input|Input)$/] > JSXAttribute[name.name='type'][value.value=/^(checkbox|radio|range|color|date|time|datetime-local|month|week|file|search)$/]",
    'Use o componente de shared/ui (Switch, ChoiceChips, Slider, DatePicker, FileButton, SearchInput...).',
  ),
  nativeUi(
    "JSXOpeningElement[name.name=/^[a-z]/][name.name!='iframe'] > JSXAttribute[name.name='title']",
    'Use Tooltip de shared/ui no lugar do atributo title.',
  ),
  // Estes repassam o title para o elemento HTML
  nativeUi(
    'JSXOpeningElement[name.name=/^(Button|Link|NavLink|Badge|Input|Label)$/] > JSXAttribute[name.name="title"]',
    'Use Tooltip de shared/ui no lugar do atributo title.',
  ),
  nativeUi(
    "JSXOpeningElement[name.name='form']:not(:has(JSXAttribute[name.name='noValidate']))",
    'Todo form leva noValidate: os erros são mostrados com FieldError.',
  ),
];

// Fronteiras entre pastas: app -> features -> shared/config
const boundaries = [
  // Uma feature só importa outra pelo index dela (@/features/nome)
  ...features.map((feature) =>
    restrictImports(
      [`src/features/${feature}/**/*.{ts,tsx}`],
      `^(@/features/(?!${feature}/)[^/]+/|(\\.\\./)+(${features.filter((f) => f !== feature).join('|')})/|@/app/)`,
      'Não importe arquivos internos de outra feature nem de app. Use o index da feature ou mova o código para shared.',
    ),
  ),
  restrictImports(
    ['src/{shared,config}/**/*.{ts,tsx}'],
    '^@/(features|app)/',
    'shared e config não podem depender de features nem de app.',
  ),
];

export default defineConfig([
  // api.ts é gerado a partir do backend
  globalIgnores(['dist', 'src/shared/types/api.ts']),
  // Em JavaScript só restam arquivos de configuração
  { files: ['**/*.js'], extends: [js.configs.recommended], languageOptions: { globals: globals.node } },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
    rules: {
      // Tirar uma chave com `...rest` não é variável sem uso
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  // Arquivo de componente só exporta componente, senão a recarga rápida do Vite não funciona
  { files: ['**/*.tsx'], extends: [reactRefresh.configs.vite] },
  // O kit (shared/ui) é o único lugar que desenha controles nativos
  {
    files: ['src/**/*.tsx'],
    ignores: ['src/shared/ui/**', 'src/**/*.test.tsx'],
    rules: { 'no-restricted-syntax': ['error', ...NATIVE_UI], 'no-alert': 'error' },
  },
  ...boundaries,
]);
