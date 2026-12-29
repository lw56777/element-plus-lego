import { mount } from '@vue/test-utils';
import { ElButton, ElInput } from 'element-plus';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { __setGlobalComponentMap } from '@element-plus-lego/hooks';
import { EplSearch } from '..';

describe('EplSearch', () => {
  beforeEach(() => __setGlobalComponentMap({ input: ElInput, button: ElButton }));
  afterEach(() => __setGlobalComponentMap({}));

  it('回写搜索条件，支持插槽替换并跳过隐藏项', async () => {
    const modelValue = { keyword: '上海', region: '华东' };
    const wrapper = mount(EplSearch, {
      props: {
        modelValue,
        items: [
          { prop: 'keyword', compProps: { placeholder: '关键词' } },
          { prop: 'region' },
          { prop: 'id', label: '内部编号', hidden: true },
        ],
      },
      slots: { region: '<span>指定地区</span>' },
    });

    expect(wrapper.text()).toContain('指定地区');
    expect(wrapper.text()).not.toContain('内部编号');
    expect(wrapper.findAll('input')).toHaveLength(1);
    const input = wrapper.get('input');
    expect(input.attributes('placeholder')).toBe('关键词');
    expect(input.element.value).toBe('上海');
    await input.setValue('北京');
    expect(modelValue).toEqual({ keyword: '北京', region: '华东' });
  });

  it('按搜索、重置、刷新顺序生成操作，每次点击只调用对应监听器', async () => {
    const onSearch = vi.fn();
    const onReset = vi.fn();
    const onRefresh = vi.fn();
    const wrapper = mount(EplSearch, {
      attrs: { onRefresh, onSearch, onReset },
    });
    const buttons = wrapper.findAll('button');
    expect(buttons.map(button => button.text())).toEqual(['搜索', '重置', '刷新']);

    await buttons[0].trigger('click');
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onReset).not.toHaveBeenCalled();
    expect(onRefresh).not.toHaveBeenCalled();
    await buttons[1].trigger('click');
    expect(onReset).toHaveBeenCalledTimes(1);
    await buttons[2].trigger('click');
    expect(onRefresh).toHaveBeenCalledTimes(1);

    await wrapper.setProps({ showSearch: false });
    expect(buttons[0].isVisible()).toBe(false);
    expect(buttons[1].isVisible()).toBe(true);
  });

  it('未配置字段时渲染自定义条件，仅显示可用的操作按钮', async () => {
    const onExport = vi.fn();
    const wrapper = mount(EplSearch, {
      props: {
        modelValue: {},
        emits: [
          { name: '导出', onClick: onExport },
          { name: '删除', hidden: true },
        ],
      },
      slots: { filter: '<span>自定义筛选</span>' },
    });

    expect(wrapper.text()).toContain('自定义筛选');
    expect(wrapper.findAll('button')).toHaveLength(1);
    const button = wrapper.get('button');
    expect(button.text()).toBe('导出');
    await button.trigger('click');
    expect(onExport).toHaveBeenCalledTimes(1);
  });
});
