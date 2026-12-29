import { mount } from '@vue/test-utils';
import { ElInput } from 'element-plus';
import { h, markRaw } from 'vue';
import { describe, expect, it } from 'vitest';
import { EplDescriptions } from '..';

describe('EplDescriptions', () => {
  it('显示文本与数字零，过滤隐藏项并透传描述列表属性', () => {
    const wrapper = mount(EplDescriptions, {
      attrs: { title: '用户信息' },
      props: {
        items: [
          { label: '积分', value: 0 },
          { label: '手机号', value: '保密', hidden: true },
        ],
      },
    });

    expect(wrapper.text()).toContain('用户信息');
    expect(wrapper.text()).toContain('积分');
    expect(wrapper.text()).toContain('0');
    expect(wrapper.text()).not.toContain('手机号');
    expect(wrapper.text()).not.toContain('保密');
  });

  it('标签和值的同名插槽均优先于配置内容', () => {
    const wrapper = mount(EplDescriptions, {
      props: { items: [{ label: 'statusLabel', value: 'statusValue' }] },
      slots: {
        statusLabel: '<strong>状态</strong>',
        statusValue: '<em>正常</em>',
      },
    });

    expect(wrapper.get('strong').text()).toBe('状态');
    expect(wrapper.get('em').text()).toBe('正常');
    expect(wrapper.text()).not.toContain('status');
  });

  it('支持动态标签和可编辑值，按 prop 回写对应字段', async () => {
    const modelValue = { name: '张三' };
    const wrapper = mount(EplDescriptions, {
      props: {
        modelValue,
        items: [
          {
            label: { compType: () => h('strong', '姓名') },
            value: {
              prop: 'name',
              compType: markRaw(ElInput),
              compProps: { placeholder: '请输入姓名' },
            },
          },
        ],
      },
    });

    expect(wrapper.get('strong').text()).toBe('姓名');
    const input = wrapper.get('input');
    expect(input.attributes('placeholder')).toBe('请输入姓名');
    expect(input.element.value).toBe('张三');
    await input.setValue('李四');
    expect(modelValue.name).toBe('李四');
  });
});
