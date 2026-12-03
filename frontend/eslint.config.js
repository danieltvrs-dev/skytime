import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // dev-dist é gerado pelo vite-plugin-pwa no `npm run dev` (service worker).
  globalIgnores(['dist', 'dev-dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // Contexts exportam Provider + hook no mesmo arquivo (padrão do projeto).
      'react-refresh/only-export-components': [
        'error',
        { allowExportNames: ['useMotion', 'useTheme', 'useUnits'] },
      ],
    },
  },
])
