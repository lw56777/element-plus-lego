import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { ElInputNumber } from 'element-plus';
import { EplInputNumber } from '..';

describe('EplInputNumber', () => {
  it.each([
    ['0', 0],
    ['12.5', 12.5],
    ['', null],
    ['   ', null],
    ['invalid', null],
  ] as const)('挂载时将接口字符串 %j 转换为 %j', (input, expected) => {
    const update = vi.fn();
    const wrapper = mount(EplInputNumber, {
      props: { modelValue: input, 'onUpdate:modelValue': update },
    });
    expect(wrapper.getComponent(ElInputNumber).props('modelValue')).toBe(expected);
    expect(update).toHaveBeenCalledExactlyOnceWith(expected);
  });

  it('数字零保持不变，默认隐藏步进按钮并允许覆盖原生属性', async () => {
    const wrapper = mount(EplInputNumber, {
      props: { modelValue: 0, min: -5, step: 0.5 },
    });
    const input = wrapper.getComponent(ElInputNumber);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(input.props()).toMatchObject({
      min: -5,
      step: 0.5,
      controls: false,
      align: 'left',
    });
    await input.get('input').setValue('3');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([3]);
  });
});
