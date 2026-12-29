import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useRequest } from '../useRequest';

describe('useRequest', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('默认自动执行，区分原始响应、业务数据和请求中的状态', async () => {
    const { promise, resolve } = Promise.withResolvers<unknown>();
    const request = useRequest(() => promise, { initData: [] });
    expect(request.data.value).toEqual([]);
    await vi.runAllTimersAsync();
    expect(request.loading.value).toBe(true);
    const response = { data: [1, 2], total: 2 };
    resolve(response);
    await vi.runAllTimersAsync();
    expect(request.data.value).toEqual([1, 2]);
    expect(request.result.value).toEqual(response);
    expect(request.loading.value).toBe(false);
  });

  it.each([0, false, ''])('保留响应中的 data 值 %j', async value => {
    const { data } = useRequest(async () => ({ data: value }));
    await vi.runAllTimersAsync();
    expect(data.value).toBe(value);
  });

  it('并发时匹配每个请求的参数，并按顺序保留业务值和无包装的响应', async () => {
    const service = vi.fn(async value => ({ data: value }));
    const { data } = useRequest([service, service, service, async () => [1]], {
      params: [0, false, '', {}],
    });
    await vi.runAllTimersAsync();
    expect(service.mock.calls).toEqual([[0], [false], ['']]);
    expect(data.value).toEqual([0, false, '', [1]]);
  });

  it('手动请求按最后一次调用防抖，重置恢复初始嵌套参数', async () => {
    const service = vi.fn(async () => []);
    const { params, run, reset } = useRequest(service, {
      immediate: false,
      delay: 100,
      params: { filter: { name: '' } },
    });
    await vi.runAllTimersAsync();
    expect(service).not.toHaveBeenCalled();
    run();
    await vi.advanceTimersByTimeAsync(50);
    params.value.filter.name = '北京';
    run();
    await vi.advanceTimersByTimeAsync(99);
    expect(service).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(service).toHaveBeenCalledExactlyOnceWith({ filter: { name: '北京' } });
    reset();
    expect(params.value).toEqual({ filter: { name: '' } });
  });

  it('请求失败时记录异常并结束加载', async () => {
    const reason = new Error('离线');
    const request = useRequest(() => Promise.reject(reason));
    await vi.runAllTimersAsync();
    expect(request.loading.value).toBe(false);
    expect(request.error.value).toBe(reason);
  });
});
