<script setup lang="ts">
import { computed, inject, ref, useAttrs, type Component } from "vue";

import SidebarTip from "../internal/SidebarTip.vue";
import { cx } from "../internal/cx";
import { ITEM, WITHIN } from "../internal/sidebar-context";
import { useRow } from "../internal/useRow";

defineOptions({ inheritAttrs: false });

/**
 * A row's button: an icon and a label, or anything else. In a row that holds
 * others, → shows them and ← hides them.
 */
const props = withDefaults(
  defineProps<{
    /** Marks it as the open row. Or give the row a `value`, and the `Sidebar` the open one's. */
    isActive?: boolean;
    /** What it's known by to the `Sidebar`'s `value`, which a press on it sets. */
    value?: string;
    /** An element to draw it as, in place of a button: `"a"`, or a router's link. */
    as?: Component | string;
    /** `lg` is a taller row that holds anything: a picture beside two lines, as a conversation or a city has. */
    size?: "sm" | "default" | "lg";
    /** Its label, shown beside it once the sidebar is down to its icons. */
    tooltip?: string;
  }>(),
  { size: "default", isActive: undefined },
);
const emit = defineEmits<{ click: [event: MouseEvent] }>();

const attrs = useAttrs();
const el = ref<HTMLElement | null>(null);
const item = inject(ITEM, null);
const within = inject(WITHIN, null);
const icons = computed(() => !!within?.icons);
// A row that holds others and goes nowhere itself shows and hides them
// on a press, as its chevron does.
const parent = computed(() => !!item?.collapsible && props.value === undefined && !props.as && !icons.value);
const { row, press } = useRow(
  () => props,
  (event) => {
    emit("click", event);
    if (parent.value && !event.defaultPrevented) item!.toggle();
  },
);

const tipped = ref(false);
const tips = computed(() => props.tooltip != null && icons.value);
const show = () => {
  if (tips.value) tipped.value = true;
};
const hide = () => {
  if (tips.value) tipped.value = false;
};

const keyed = (event: KeyboardEvent) => {
  if (event.defaultPrevented || !item?.collapsible || icons.value) return;
  const rtl = getComputedStyle(event.currentTarget as Element).direction === "rtl";
  const opens = event.key === (rtl ? "ArrowLeft" : "ArrowRight");
  const closes = event.key === (rtl ? "ArrowRight" : "ArrowLeft");
  if ((opens && !item.open) || (closes && item.open)) {
    event.preventDefault();
    item.toggle(opens);
  }
};

const bindings = computed(() => {
  const { class: theirClass, style, onClick: _click, ...rest } = attrs;
  return {
    ...rest,
    ...row.value,
    id: item?.collapsible ? item.label : undefined,
    class: cx("lg-sidebar-menu-button", theirClass as string | undefined),
    style,
    type: props.as ? undefined : "button",
    "data-size": props.size === "default" ? undefined : props.size,
    "aria-expanded": item?.collapsible ? item.open : undefined,
  };
});
</script>

<template>
  <component :is="props.as ?? 'button'" ref="el" v-bind="bindings" @keydown="keyed" @pointerenter="show" @pointerleave="hide" @focus="show" @blur="hide" @click="press">
    <slot />
  </component>
  <SidebarTip v-if="tips && tipped && el" :of="el">
    <slot name="tooltip">{{ props.tooltip }}</slot>
  </SidebarTip>
</template>
