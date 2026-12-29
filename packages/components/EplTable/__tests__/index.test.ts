import { flushPromises, mount } from '@vue/test-utils';
import { ElInput, ElPagination } from 'element-plus';
import { describe, expect, it } from 'vitest';
import { h, markRaw, ref } from 'vue';
import { EplTable } from '..';

describe('EplTable 和 EplTableColumn', () => {
  it('递归渲染分组表头，过滤隐藏列并响应数据替换', async () => {
    const rows = ref([{ name: '张三', phone: '123' }]);
    const wrapper = mount(() =>
      h(EplTable, {
        modelValue: rows.value,
        columns: [
          {
            label: '用户',
            child: [
              { label: '姓名', prop: 'name' },
              { label: '电话', prop: 'phone', hidden: true },
            ],
          },
        ],
      }),
    );
    await flushPromises();

    expect(wrapper.findAll('th').map(th => th.text())).toEqual([
      '用户',
      '姓名',
    ]);
    expect(wrapper.get('tbody').text()).toBe('张三');
    rows.value = [{ name: '李四', phone: '456' }];
    await flushPromises();
    expect(wrapper.get('tbody').text()).toBe('李四');
  });

  it('表头与单元格插槽获得对应作用域，单元格插槽优先于动态组件', async () => {
    const wrapper = mount(EplTable, {
      props: {
        modelValue: [{ name: '张三' }],
        columns: [
          {
            label: '姓名',
            prop: 'name',
            header: 'nameHeader',
            compType: () => h('span', '默认内容'),
          },
        ],
      },
      slots: {
        nameHeader: ({ column }) => h('span', '用户' + column.label),
        name: ({ row, $index }) => h('span', `${$index + 1}.${row.name}`),
      },
    });
    await flushPromises();

    expect(wrapper.get('th').text()).toBe('用户姓名');
    expect(wrapper.get('td').text()).toBe('1.张三');
  });

  it('透传动态组件属性，编辑单元格只更新当前行的绑定字段', async () => {
    const rows = [{ name: '张三' }, { name: '李四' }];
    const wrapper = mount(EplTable, {
      props: {
        modelValue: rows,
        columns: [
          {
            label: '姓名',
            prop: 'name',
            header: ({ column }) => h('strong', column.label + '（可编辑）'),
            compType: markRaw(ElInput),
            compProps: { placeholder: '请输入姓名' },
          },
        ],
      },
    });
    await flushPromises();

    expect(wrapper.get('th strong').text()).toBe('姓名（可编辑）');
    const input = wrapper.findAll('tbody input')[1];
    expect(input.attributes('placeholder')).toBe('请输入姓名');
    await input.setValue('王五');
    expect(rows).toEqual([{ name: '张三' }, { name: '王五' }]);
  });

  it('支持通过表格实例查询并清空勾选的行', async () => {
    const rows = [{ id: 1 }, { id: 2 }];
    const wrapper = mount(EplTable, {
      props: {
        modelValue: rows,
        columns: [{ label: '选择', type: 'selection' }],
      },
    });
    await flushPromises();

    await wrapper.get('tbody input[type="checkbox"]').setValue(true);
    expect(wrapper.vm.getSelectionRows()).toEqual([rows[0]]);
    wrapper.vm.clearSelection();
    expect(wrapper.vm.getSelectionRows()).toEqual([]);
  });

  it('总条数为零时隐藏分页，也可以通过总页数开启分页', async () => {
    const pageCount = ref(0);
    const wrapper = mount(() =>
      h(EplTable, { pageProps: { total: 0, pageCount: pageCount.value } }),
    );
    expect(wrapper.findComponent(ElPagination).exists()).toBe(false);
    pageCount.value = 3;
    await flushPromises();
    expect(wrapper.getComponent(ElPagination).props('pageCount')).toBe(3);
  });

  it('分页优先使用独立的双向绑定，翻页和切换每页条数分别更新', async () => {
    const currentPage = ref(2);
    const pageSize = ref(10);
    const wrapper = mount(() =>
      h(EplTable, {
        currentPage: currentPage.value,
        pageSize: pageSize.value,
        'onUpdate:currentPage': page => (currentPage.value = page),
        'onUpdate:pageSize': size => (pageSize.value = size),
        pageProps: {
          total: 100,
          currentPage: 1,
          pageSize: 50,
          pageSizes: [10, 20],
          layout: 'sizes, prev, pager, next',
          teleported: false,
        },
      }),
    );
    const pagination = wrapper.getComponent(ElPagination);
    expect(pagination.props('currentPage')).toBe(2);
    expect(pagination.props('pageSize')).toBe(10);

    await pagination.get('.btn-next').trigger('click');
    expect(currentPage.value).toBe(3);
    await pagination.get('.el-select__wrapper').trigger('click');
    await pagination.findAll('[role="option"]')[1].trigger('click');
    expect(pageSize.value).toBe(20);
  });
});
