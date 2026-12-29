import { mount } from '@vue/test-utils';
import { ElInput } from 'element-plus';
import { computed, h, nextTick, ref } from 'vue';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { __setGlobalComponentMap } from '@element-plus-lego/hooks';
import { EplForm, useEplForm } from '..';

describe('EplForm', () => {
  beforeEach(() => __setGlobalComponentMap({ input: ElInput }));
  afterEach(() => __setGlobalComponentMap({}));

  it('读取数组中的嵌套字段，编辑时只更新目标项', async () => {
    const modelValue = { addresses: [{ city: '杭州' }, { city: '上海' }] };
    const wrapper = mount(EplForm, {
      props: {
        modelValue,
        items: [
          {
            prop: 'addresses[1].city',
            compProps: { placeholder: '城市' },
          },
        ],
      },
    });

    const input = wrapper.get('input');
    expect(input.element.value).toBe('上海');
    expect(input.attributes('placeholder')).toBe('城市');
    await input.setValue('北京');
    expect(modelValue.addresses).toEqual([{ city: '杭州' }, { city: '北京' }]);
  });

  it('渲染动态标签，字段插槽覆盖默认控件，隐藏字段不渲染', () => {
    const wrapper = mount(EplForm, {
      props: {
        modelValue: {},
        items: [
          { prop: 'id', label: '内部编号', hidden: true },
          {
            prop: 'name',
            label: { compType: () => h('strong', '姓名') },
          },
        ],
      },
      slots: { name: '<span>只读姓名</span>' },
    });

    expect(wrapper.get('strong').text()).toBe('姓名');
    expect(wrapper.text()).toContain('只读姓名');
    expect(wrapper.text()).not.toContain('内部编号');
    expect(wrapper.find('input').exists()).toBe(false);
  });

  it('useEplForm 暴露表单校验与重置方法，并响应字段配置变化', async () => {
    const modelValue = ref({ name: '' });
    const hidden = ref(false);
    const [Form, form] = useEplForm({
      modelValue,
      items: computed(() => [{ prop: 'name', hidden: hidden.value }]),
      rules: { name: [{ required: true, message: '请填写姓名' }] },
    });
    const wrapper = mount(Form);

    await expect(form.value!.validate()).rejects.toMatchObject({
      name: [{ message: '请填写姓名' }],
    });
    await wrapper.get('input').setValue('张三');
    await expect(form.value!.validate()).resolves.toBe(true);
    form.value!.resetFields();
    await nextTick();
    expect(modelValue.value.name).toBe('');
    expect(wrapper.get('input').element.value).toBe('');

    hidden.value = true;
    await nextTick();
    expect(wrapper.find('input').exists()).toBe(false);
  });
});
