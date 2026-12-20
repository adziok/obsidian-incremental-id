import obsidianmd from 'eslint-plugin-obsidianmd';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import { globalIgnores, defineConfig } from 'eslint/config';

export default defineConfig(
  globalIgnores([
    'node_modules',
    'dist',
    'main.js',
    'eslint.config.mjs',
    'esbuild.config.mjs',
    'version-bump.mjs',
    'jest.config.js',
    'versions.json',
    'package-lock.json',
    'tsconfig.json',
  ]),
  {
    languageOptions: {
      globals: {
        ...globals.browser,
      },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  ...obsidianmd.configs.recommended,
  {
    files: ['**/*.ts'],
    ...prettierRecommended,
  },
);
