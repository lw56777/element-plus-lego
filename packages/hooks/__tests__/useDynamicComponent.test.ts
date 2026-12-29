import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import { __setGlobalComponentMap, useDynamicComponent } from '../useDynamicComponent';

describe('useDynamicComponent', () => {
  afterEach(() => __setGlobalComponentMap({}));

  it('未指定类型时使用默认组件，也能直接传入组件对象', () => {
    const input = { render: () => h('input') };
    const button = { render: () => h('button') };
    __setGlobalComponentMap({ input, button });
    const { getComponent } = useDynamicComponent('input');
    expect(getComponent(undefined)).toBe(input);
    expect(getComponent('button')).toBe(button);
    expect(getComponent(button)).toBe(button);
  });

  it('把行作用域传给渲染函数', () => {
    const { getComponent } = useDynamicComponent();
    const scope = { row: { name: '张三' } };
    const render = ({ row }: typeof scope) => h('strong', row.name);
    const wrapper = mount({ render: () => getComponent(render, scope) });
    expect(wrapper.get('strong').text()).toBe('张三');
  });

  it.each(['未知标签', 0])('未映射的 %j 回退为文本', value => {
    const { getComponent } = useDynamicComponent();
    expect(mount(getComponent(value)).text()).toBe(String(value));
  });
});
