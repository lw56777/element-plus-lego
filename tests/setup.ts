import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, vi } from 'vitest';

enableAutoUnmount(afterEach);

// jsdom 不计算布局，表格挂载时只需要注册和取消尺寸监听。
if (typeof ResizeObserver === 'undefined') {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
}
