import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      include: ['src/lib/**/*.ts', 'src/app/api/**/*.ts'],
      // Seuils volontairement modestes à l'étape 1 (Bootstrap).
      // Ils sont remontés à 80/75 à l'étape 3 (Qualité) — cf. docs/ROADMAP.md.
      thresholds: {
        statements: 75,
        branches: 50,
        functions: 80,
        lines: 75,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
