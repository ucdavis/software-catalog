import pluginQuery from '@tanstack/eslint-plugin-query';
import pluginRouter from '@tanstack/eslint-plugin-router';
import { defineConfig } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

// CodeRabbit can load these plugins in its hosted ESLint sandbox.
export default defineConfig(
  {
    ignores: [
      '**/dist/**',
      '**/src/routeTree.gen.ts',
      '**/vite.config.ts.timestamp-*',
    ],
  },
  {
    basePath: import.meta.dirname,
    extends: [
      reactHooks.configs.flat.recommended,
      ...pluginQuery.configs['flat/recommended'],
      ...pluginRouter.configs['flat/recommended'],
    ],
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    languageOptions: { parser: tseslint.parser },
  },
  {
    basePath: import.meta.dirname,
    extends: [tseslint.configs.recommended],
    files: ['**/*.{ts,tsx,mts,cts}'],
  }
);
