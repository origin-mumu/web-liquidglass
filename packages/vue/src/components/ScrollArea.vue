<script setup lang="ts">
import { computed, ref, useAttrs } from "vue";

import { cx } from "../internal/cx";
import ScrollEdges from "../internal/ScrollEdges.vue";

defineOptions({ inheritAttrs: false });

/**
 * A view that scrolls under a bar, as a window's content does under its
 * toolbar on macOS: what passes behind the bar is blurred and faded down to
 * a line at the bar's foot, and the scroller starts below it. `class` and
 * `style` size the area; everything else, and the ref, is the view's that
 * scrolls.
 */
const props = defineProps<{
  /**
   * How deep the bar that lies over its top is, in px or as a CSS length.
   * What it holds starts under the bar, and softens as it scrolls up behind
   * it. With none, it softens at its top edge alone.
   */
  bar?: number | string;
  /**
   * How deep what lies over its bottom is, such as a sidebar's footer. What
   * it holds ends above it, and softens as it scrolls down behind it.
   */
  foot?: number | string;
}>();

const attrs = useAttrs();
const view = ref<HTMLDivElement | null>(null);

const length = (value: number | string) => (typeof value === "number" ? `${value}px` : value);
const depth = computed(() => ({
  ...(props.bar == null ? undefined : { "--lg-edge-top-size": length(props.bar) }),
  ...(props.foot == null ? undefined : { "--lg-edge-bottom-size": length(props.foot) }),
}));
const rootAttrs = computed(() => ({ class: attrs.class as string | undefined, style: { ...depth.value, ...(attrs.style as object | undefined) } }));
const viewAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs;
  return rest;
});
</script>

<template>
  <div
    :class="cx('lg-scroll lg-scroll-area', rootAttrs.class)"
    :data-bar="props.bar == null ? undefined : ''"
    :data-foot="props.foot == null ? undefined : ''"
    :style="rootAttrs.style"
  >
    <div ref="view" v-bind="viewAttrs" class="lg-scroll-view"><slot /></div>
    <!-- 等 view 挂上再渲染：首次渲染时 ref 还是空的，子组件挂载那一刻拿不到它。 -->
    <ScrollEdges v-if="view" :view="view" :bar="props.bar != null" :foot="props.foot != null" />
  </div>
</template>
