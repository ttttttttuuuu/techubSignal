import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

/** shadcn / Radix 等常同时导出组件与 cva 变体 helper，对 Fast Refresh 无实质影响 */
const uiAndSharedModules = [
  'src/components/ui/**/*.{ts,tsx}',
  'src/components/layout/**/*.{ts,tsx}',
  'src/context/**/*.{ts,tsx}',
  'src/components/icons/**/*.{ts,tsx}',
]

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      // 与常见数据同步写法冲突（hydration、先 setLoading 再 fetch 等）；消除噪音，保留 exhaustive-deps 即可
      'react-hooks/set-state-in-effect': 'off',
      // 动态标签 + ref、部分第三方用法会误报
      'react-hooks/refs': 'off',
    },
  },
  {
    files: uiAndSharedModules,
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
])
