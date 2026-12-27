import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

export default [
  { ignores: ['dist', 'tmp', 'akiboupie', 'archive'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        console: 'readonly', document: 'readonly', window: 'readonly', location: 'readonly',
        URL: 'readonly', URLSearchParams: 'readonly',
        localStorage: 'readonly', matchMedia: 'readonly', addEventListener: 'readonly',
        removeEventListener: 'readonly', requestAnimationFrame: 'readonly', PopStateEvent: 'readonly',
        AbortController: 'readonly', Event: 'readonly', IntersectionObserver: 'readonly', ResizeObserver: 'readonly', cancelAnimationFrame: 'readonly', clearInterval: 'readonly', clearTimeout: 'readonly', crypto: 'readonly', fetch: 'readonly', indexedDB: 'readonly', navigator: 'readonly', performance: 'readonly', queueMicrotask: 'readonly', setInterval: 'readonly', setTimeout: 'readonly'
      },
      parserOptions: { ecmaFeatures: { jsx: true } }
    },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': 'off',
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }]
    }
  }
]
