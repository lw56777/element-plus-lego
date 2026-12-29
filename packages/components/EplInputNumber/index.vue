<script setup lang="ts">
import { computed, getCurrentInstance, onMounted } from 'vue';
import type { ComponentInstance } from 'vue';
import { ElInputNumber } from 'element-plus';

const inputNumberRef = exposed => {
  inputNumberInstance.exposed = exposed;
};
const inputNumberInstance = getCurrentInstance();
const modelValue = defineModel<number | string | null>({
  required: true,
});

const inputValue = computed(() => {
  const value = modelValue.value;
  if (typeof value === 'number') return value;
  if (!value?.trim()) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
});

onMounted(() => {
  if (typeof modelValue.value !== 'number' && modelValue.value !== null) {
    modelValue.value = inputValue.value;
  }
});

// 复用原生属性和实例方法，modelValue 由当前组件声明，以兼容接口字符串。
type InputInstance = ComponentInstance<typeof ElInputNumber>;
defineExpose({} as Omit<InputInstance, '$props'> & {
  $props: Omit<InputInstance['$props'], 'modelValue'>;
});
</script>

<template>
  <el-input-number
    :ref="inputNumberRef"
    :model-value="inputValue"
    @update:model-value="modelValue = $event"
    :controls="false"
    align="left"
    v-bind="$attrs"
    class="epl-input-number"
  />
</template>

<style lang="scss">
@use 'sass:map';
@use 'element-plus/theme-chalk/src/common/var.scss' as *;

@mixin input-padding($size) {
  padding: $border-width map.get($input-padding-horizontal, $size) -
    $border-width;
}

.epl-input-number {
  &.is-without-controls {
    .el-input {
      .el-input__wrapper {
        @include input-padding('default');
      }

      &--large {
        .el-input__wrapper {
          @include input-padding('large');
        }
      }

      &--small {
        .el-input__wrapper {
          @include input-padding('small');
        }
      }
    }
  }
}
</style>
