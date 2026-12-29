import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    // 让 Vite 处理 async-validator 的 CommonJS 默认导出，保持与浏览器构建一致。
    server: { deps: { inline: ['element-plus', 'async-validator'] } },
    setupFiles: ['./tests/setup.ts'],
    include: ['packages/**/__tests__/**/*.test.ts', 'tests/**/*.test.ts'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['index.ts', 'packages/**/*.{ts,vue}'],
      exclude: ['**/__tests__/**', '**/*.d.ts'],
      reporter: ['text', 'html', 'json-summary'],
    },
  },
});
