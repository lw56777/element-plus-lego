import { nextTick } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePagination, __setGlobalPagination } from '../usePagination';

describe('usePagination', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    __setGlobalPagination({});
    vi.useRealTimers();
  });

  it('以默认分页和筛选条件请求，响应后同步总数', async () => {
    const service = vi.fn(async () => ({ data: { total: 63 } }));
    const page = usePagination(service, { params: { city: '杭州' } });
    expect(page.pageProps.value.total).toBe(0);
    await vi.runAllTimersAsync();
    expect(service).toHaveBeenCalledExactlyOnceWith({
      city: '杭州',
      currentPage: 1,
      pageSize: 10,
    });
    expect(page.pageProps.value.total).toBe(63);
  });

  it('局部配置覆盖全局默认值，页码和条数同步变化只请求一次', async () => {
    __setGlobalPagination({
      currentPageKey: 'page',
      pageSizeKey: 'limit',
      totalKey: 'count',
      pageSize: 50,
    });
    const service = vi.fn(async () => ({ count: 120 }));
    const page = usePagination(service, {
      immediate: false,
      pagination: { pageSize: 20, layout: 'prev, pager, next' },
    });
    expect(page.params.value).toEqual({ page: 1, limit: 20 });
    page.currentPage.value = 2;
    page.pageSize.value = 30;
    await nextTick();
    await vi.runAllTimersAsync();
    expect(service).toHaveBeenCalledExactlyOnceWith({ page: 2, limit: 30 });
    expect(page.pageProps.value).toMatchObject({
      total: 120,
      layout: 'prev, pager, next',
    });
  });

  it('重置同时恢复筛选条件和初始分页', async () => {
    const page = usePagination(async () => ({}), {
      params: { q: '初始' },
      pagination: { currentPage: 2, pageSize: 20 },
    });
    page.params.value.q = '新条件';
    page.currentPage.value = 4;
    page.pageSize.value = 50;
    await nextTick();
    page.reset();
    await nextTick();
    await vi.runAllTimersAsync();
    expect(page.params.value).toEqual({ q: '初始', currentPage: 2, pageSize: 20 });
    expect(page.currentPage.value).toBe(2);
    expect(page.pageSize.value).toBe(20);
  });
});
