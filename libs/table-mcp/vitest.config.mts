import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'table-mcp',
    root: import.meta.dirname,
    environment: 'node',
    include: ['src/**/*.spec.ts'],
  },
});
