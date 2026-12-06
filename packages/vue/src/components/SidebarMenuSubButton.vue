<script setup lang="ts">
import { computed, useAttrs, type Component } from "vue";

import { cx } from "../internal/cx";
import { useRow } from "../internal/useRow";

defineOptions({ inheritAttrs: false });

/** The button of a row under a row. */
const props = withDefaults(
  defineProps<{
    /** Marks it as the open row. Or give the row a `value`, and the `Sidebar` the open one's. */
    isActive?: boolean;
    /** What it's known by to the `Sidebar`'s `value`, which a press on it sets. */
    value?: string;
    /** An element to draw it as, in place of a button: `"a"`, or a router's link. */
    as?: Component | string;
  }>(),
  { isActive: undefined },
);
const emit = defineEmits<{ click: [event: MouseEvent] }>();

const attrs = useAttrs();
const { row, press } = useRow(() => props, (event) => emit("click", event));

const bindings = computed(() => {
  const { class: theirClass, style, onClick: _click, ...rest } = attrs;
  return {
    ...rest,
    ...row.value,
    class: cx("lg-sidebar-menu-sub-button", theirClass as string | undefined),
    style,
    type: props.as ? undefined : "button",
  };
});
</script>

<template>
  <component :is="props.as ?? 'button'" v-bind="bindings" @click="press"><slot /></component>
</template>
