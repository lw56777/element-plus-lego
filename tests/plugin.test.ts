import { createApp, h } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import ElementPlusLego, {
  __setGlobalComponentMap,
  __setGlobalPagination,
  useDynamicComponent,
  usePagination,
} from '../index';

describe('ElementPlusLego 插件', () => {
  const input = { render: () => h('input') };

  afterEach(() => {
    __setGlobalComponentMap({});
    __setGlobalPagination({});
  });

  it('支持直接传入组件映射', () => {
    createApp({}).use(ElementPlusLego, { input });
    expect(useDynamicComponent().getComponent('input')).toBe(input);
  });

  it('支持同时设置组件映射和全局分页参数', () => {
    createApp({}).use(ElementPlusLego, {
      componentMap: { input },
      pagination: { pageSizeKey: 'limit', pageSize: 25 },
    });
    expect(useDynamicComponent('input').getComponent(undefined)).toBe(input);
    const page = usePagination(async () => [], { immediate: false });
    expect(page.params.value).toEqual({ currentPage: 1, limit: 25 });
  });
});
