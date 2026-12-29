import { DOMWrapper, flushPromises } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, getCurrentInstance, h, nextTick } from 'vue';
import type { App, Component, VNode } from 'vue';
import { useEplDialog } from '..';

type Dialog = ReturnType<typeof useEplDialog>;

// 函数式弹窗独立挂载，不在 Vue Test Utils 的自动卸载范围内。
let app: App | undefined;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
});

afterEach(() => {
  const host = document.querySelector('.el-overlay')?.closest('[data-v-app]');
  app?.unmount();
  app = undefined;
  host?.remove();
  vi.useRealTimers();
});

async function openDialog(
  content: Component | string,
  footer: (dialog: Dialog) => VNode[],
  props = {},
) {
  const cb = vi.fn();
  const dialog = useEplDialog(content, props, {
    title: '编辑',
    lockScroll: false,
    destroyOnClose: true,
    transition: { name: 'test', css: false },
    footer: () => {
      app = getCurrentInstance()!.appContext.app;
      return footer(dialog);
    },
    cb,
  });
  await nextTick();
  const buttons = document.querySelectorAll<HTMLButtonElement>(
    '.el-dialog__footer button',
  );
  return { dialog, buttons, cb, button: new DOMWrapper(buttons[0]) };
}

describe('useEplDialog', () => {
  it('显示文本内容和自定义取消按钮，取消时不执行回调', async () => {
    const { buttons, button, cb } = await openDialog('确定退出吗？', dialog => [
      dialog.createConfirm({ hidden: true }),
      dialog.createCancel('返回'),
    ]);
    expect(document.body.textContent).toContain('确定退出吗？');
    expect(buttons).toHaveLength(1);
    expect(button.text()).toBe('返回');
    await button.trigger('click');
    await flushPromises();
    expect(document.querySelector('.el-dialog')).toBeNull();
    expect(cb).not.toHaveBeenCalled();
  });

  it('默认等待内容组件的 confirm 完成，再执行回调并关闭', async () => {
    let finish!: () => void;
    const pending = new Promise<void>(resolve => (finish = resolve));
    const confirm = vi.fn(() => pending);
    const Form = defineComponent({
      props: { name: String },
      setup(props, { expose }) {
        expose({ confirm });
        return () => h('div', props.name);
      },
    });
    const { button, cb } = await openDialog(
      Form,
      dialog => [dialog.createConfirm('保存')],
      { name: '张三' },
    );
    expect(document.body.textContent).toContain('张三');
    expect(button.text()).toBe('保存');
    button.element.click();
    await nextTick();
    expect(button.element.disabled).toBe(true);
    expect(button.classes()).toContain('is-loading');
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(cb).not.toHaveBeenCalled();

    finish();
    await flushPromises();
    expect(cb).toHaveBeenCalledTimes(1);
    expect(document.querySelector('.el-dialog')).toBeNull();
  });

  it('自定义确认函数收到实例引用，禁用自动关闭后可手动关闭', async () => {
    const click = vi.fn();
    const { button, dialog, cb } = await openDialog('保存草稿', dialog => [
      dialog.createConfirm({ click, autoClose: false, type: 'success' }),
    ]);
    expect(button.classes()).toContain('el-button--success');
    button.element.click();
    await flushPromises();
    expect(click).toHaveBeenCalledTimes(1);
    expect(click).toHaveBeenCalledWith(dialog.instance);
    expect(cb).toHaveBeenCalledTimes(1);
    expect(document.querySelector('.el-dialog')).not.toBeNull();
    dialog.close();
    await flushPromises();
    expect(document.querySelector('.el-dialog')).toBeNull();
  });

  it('确认失败时保留弹窗，短暂禁用结束后可再次提交', async () => {
    const error = new Error('校验失败');
    const click = vi.fn().mockRejectedValueOnce(error);
    const { button, cb } = await openDialog('请确认', dialog => [
      dialog.createConfirm({ click }),
    ]);
    const errorHandler = vi.fn();
    app!.config.errorHandler = errorHandler;
    await button.trigger('click');
    await flushPromises();
    expect(errorHandler.mock.calls[0][0]).toBe(error);
    expect(cb).not.toHaveBeenCalled();
    expect(button.element.isConnected).toBe(true);
    expect(button.element.disabled).toBe(true);
    expect(button.classes()).not.toContain('is-loading');

    await vi.advanceTimersByTimeAsync(200);
    expect(button.element.disabled).toBe(false);
    await button.trigger('click');
    await flushPromises();
    expect(cb).toHaveBeenCalledTimes(1);
    expect(document.querySelector('.el-dialog')).toBeNull();
  });
});
