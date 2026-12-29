import { flushPromises, mount } from '@vue/test-utils';
import { ElButton } from 'element-plus';
import { describe, expect, it, vi } from 'vitest';
import { EplButton } from '..';

describe('EplButton', () => {
  it('透传按钮属性和默认插槽，未绑定点击事件时也能正常使用', async () => {
    const wrapper = mount(EplButton, {
      attrs: { type: 'primary', nativeType: 'submit' },
      slots: { default: '保存' },
    });
    const button = wrapper.get('button');
    expect(button.text()).toBe('保存');
    expect(button.attributes('type')).toBe('submit');
    expect(wrapper.getComponent(ElButton).props('type')).toBe('primary');
    await button.trigger('click');
    expect(button.element.disabled).toBe(false);
  });

  it('异步点击期间显示加载状态并防止重复提交，完成后恢复', async () => {
    let finish!: () => void;
    const pending = new Promise<void>(resolve => (finish = resolve));
    const onClick = vi.fn(() => pending);
    const wrapper = mount(EplButton, { attrs: { onClick } });
    const button = wrapper.get('button');

    await button.trigger('click');
    expect(button.classes()).toContain('is-loading');
    expect(button.element.disabled).toBe(true);
    await button.trigger('click');
    expect(onClick).toHaveBeenCalledTimes(1);

    finish();
    await flushPromises();
    expect(button.classes()).not.toContain('is-loading');
    expect(button.element.disabled).toBe(false);
  });

  it('点击失败时向上抛出错误并允许重试', async () => {
    const error = new Error('保存失败');
    const onClick = vi.fn().mockRejectedValueOnce(error);
    const errorHandler = vi.fn();
    const wrapper = mount(EplButton, {
      attrs: { onClick },
      global: { config: { errorHandler } },
    });
    const button = wrapper.get('button');
    await button.trigger('click');
    await flushPromises();

    expect(errorHandler.mock.calls[0][0]).toBe(error);
    expect(button.element.disabled).toBe(false);
    await button.trigger('click');
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});
