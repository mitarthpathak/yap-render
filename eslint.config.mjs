import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Prettier owns the formatting, so turn off rules that would disagree with it.
  prettier,
  {
    rules: {
      // next.config.mjs serves images unoptimized, so next/image would add nothing.
      '@next/next/no-img-element': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', ignoreRestSiblings: true }],
      '@typescript-eslint/no-unused-expressions': ['warn', { allowShortCircuit: true, allowTernary: true }],
      // These prepare code for the React Compiler, which this app does not use.
      // Turn them on, and fix what they report, before enabling it.
      'react-hooks/preserve-manual-memoization': 'off',
      'react-hooks/purity': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  {
    // Scripts and tests run directly in Node as CommonJS.
    files: ['**/*.cjs'],
    rules: {
      '@next/next/no-assign-module-variable': 'off',
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  globalIgnores(['.next/**', 'next-env.d.ts', 'public/**', 'docs/**', '.playwright-mcp/**', '.sign-data-cache/**']),
])
