import { computed, ref } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useShortcuts } from '../useShortcuts';

describe('useShortcuts', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2024, 0, 7, 12));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ['今日', '2024-01-07', '2024-01-07'],
    ['昨日', '2024-01-06', '2024-01-06'],
    ['本周', '2024-01-01', '2024-01-07'],
    ['上周', '2023-12-25', '2023-12-31'],
    ['本月', '2024-01-01', '2024-01-31'],
    ['上月', '2023-12-01', '2023-12-31'],
    ['过去7天', '2024-01-01', '2024-01-07'],
    ['过去30天', '2023-12-09', '2024-01-07'],
    ['本年', '2024-01-01', '2024-12-31'],
    ['上一年', '2023-01-01', '2023-12-31'],
    ['本季度', '2024-01-01', '2024-03-31'],
    ['上季度', '2023-10-01', '2023-12-31'],
  ])('周日点击“%s”返回完整的自然日区间', (text, start, end) => {
    const { shortcuts } = useShortcuts();
    const shortcut = shortcuts.find(item => item.text === text);
    expect(shortcut?.value()).toEqual([start + ' 00:00:00', end + ' 23:59:59']);
  });

  it('重复点击上月沿已选区间回溯，切换快捷项后重新以今天为准', () => {
    vi.setSystemTime(new Date(2024, 3, 10, 12));
    const selected = ref<string[]>([]);
    const { getLastMonth, getThisMonth } = useShortcuts({
      dateValue: computed(() => selected.value),
      format: 'YYYY/MM/DD',
    });
    const march = ['2024/03/01', '2024/03/31'];
    expect(getLastMonth()).toEqual(march);
    selected.value = march;
    expect(getLastMonth()).toEqual(['2024/02/01', '2024/02/29']);
    getThisMonth();
    expect(getLastMonth()).toEqual(march);
  });

  it('单日期模式在闰日只返回一个值，可单次覆盖格式', () => {
    vi.setSystemTime(new Date(2024, 2, 1));
    const { getYesterday } = useShortcuts({ type: 'point' });
    expect(getYesterday('YYYY-MM-DD')).toBe('2024-02-29');
  });
});
