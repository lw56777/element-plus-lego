import { describe, expect, it, vi } from 'vitest';
import {
  arrayToStrategy,
  formatDate,
  getLocalStorage,
  getRandomInt,
  getTextWidth,
  hasChanged,
  hexToRgba,
  isArray,
  isEqualArray,
  isFunction,
  isNumber,
  isObject,
  isOn,
  isString,
  shuffleArray,
} from '..';

describe('值与事件判断', () => {
  it('区分空值、基本类型和对象', () => {
    expect(isObject(null)).toBe(false);
    expect(isObject({})).toBe(true);
    expect(isArray([])).toBe(true);
    expect(isString('')).toBe(true);
    expect(isNumber('1')).toBe(false);
    expect(isNumber(0)).toBe(true);
    expect(isFunction(() => {})).toBe(true);
  });

  it('按 Object.is 比较 NaN、正负零和引用', () => {
    expect(hasChanged(NaN, NaN)).toBe(false);
    expect(hasChanged(0, -0)).toBe(true);
    expect(hasChanged({}, {})).toBe(true);
  });

  it('事件名要求 on 后接大写字母', () => {
    expect(isOn('onUpdate:modelValue')).toBe(true);
    expect(isOn('onclick')).toBe(false);
    expect(isOn('on')).toBe(false);
  });
});

describe('格式转换', () => {
  it('支持六位颜色、完全透明和空值', () => {
    expect(hexToRgba('#00aAfF')).toBe('rgba(0, 170, 255, 1)');
    expect(hexToRgba('ff0000', 0)).toBe('rgba(255, 0, 0, 0)');
    expect(hexToRgba('')).toBe('');
  });

  it('将三位颜色的每个分量重复展开为两位', () => {
    expect(hexToRgba('#abc')).toBe('rgba(170, 187, 204, 1)');
  });

  it('根据本地时间补零，区分月份和分钟', () => {
    const date = new Date(2024, 1, 29, 0, 5, 7);
    expect(formatDate(date)).toBe('2024-02-29 00:05:07');
    expect(formatDate(date, 'DD/MM/YYYY mm:ss')).toBe('29/02/2024 05:07');
  });
});

describe('数组与随机数', () => {
  it('按字段名或函数生成映射，保留值为零的选项', () => {
    const options = [{ code: 0, name: '停用' }];
    expect(arrayToStrategy(options, 'code', 'name')).toEqual({ 0: '停用' });
    expect(arrayToStrategy(options, item => item.name, item => item.code))
      .toEqual({ 停用: 0 });
  });

  it('数组浅比较同时检查长度、顺序和对象引用', () => {
    const item = { id: 1 };
    expect(isEqualArray([item], [item])).toBe(true);
    expect(isEqualArray([item], [{ ...item }])).toBe(false);
    expect(isEqualArray([1], [1, 2])).toBe(false);
    expect(isEqualArray([1, 2], [2, 1])).toBe(false);
  });

  it('随机整数包含区间内最小和最大的整数', () => {
    vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0.999);
    expect(getRandomInt(-2.5, 3.5)).toBe(-2);
    expect(getRandomInt(-2.5, 3.5)).toBe(3);
  });

  it('原地洗牌并保留重复项', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const values = [1, 2, 2];
    expect(shuffleArray(values)).toBe(values);
    expect(values).toEqual([2, 2, 1]);
  });
});

describe('浏览器工具', () => {
  it('存储项缺失时返回 undefined，存在时解析 JSON', () => {
    const key = 'epl-test-options';
    try {
      expect(getLocalStorage(key)).toBeUndefined();
      localStorage.setItem(key, '{"enabled":false}');
      expect(getLocalStorage(key)).toEqual({ enabled: false });
    } finally {
      localStorage.removeItem(key);
    }
  });

  it('按指定字号测量文本，测量后移除临时节点', () => {
    const count = document.body.childElementCount;
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(
      function (this: HTMLElement) {
        expect(this.isConnected).toBe(true);
        expect(this.innerText).toBe('订单编号');
        expect(this.style.fontSize).toBe('16px');
        return 64;
      },
    );

    expect(getTextWidth('订单编号', 16)).toBe(64);
    expect(document.body.childElementCount).toBe(count);
  });
});
