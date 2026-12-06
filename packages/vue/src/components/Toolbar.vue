<script setup lang="ts">
import { ref, type VNode } from "vue";

import Show from "../internal/Show";
import { cx } from "../internal/cx";
import type { ToolbarEntry, ToolbarItem } from "../internal/toolbar";
import ToolbarGroup from "./ToolbarGroup.vue";

/**
 * The bar across the top of a window, as on macOS: its buttons gathered into
 * groups that each float on their own piece of glass.
 */
const props = defineProps<{ items: ToolbarEntry[] }>();
const emit = defineEmits<{ keydown: [event: KeyboardEvent] }>();

const el = ref<HTMLDivElement | null>(null);

const isGroup = (entry: ToolbarEntry): entry is ToolbarItem[] =>
  Array.isArray(entry) && entry.every((item) => item != null && typeof item === "object" && "label" in item);

const isVNode = (entry: unknown): entry is VNode => !!entry && typeof entry === "object" && "__v_isVNode" in (entry as object);

// Tab stops at each of its buttons in turn, as on macOS. The arrows move
// between them too, as in any toolbar. Fields and controls with arrows of
// their own keep them.
const step = (event: KeyboardEvent) => {
  emit("keydown", event);
  if (event.defaultPrevented || !(event.target as Element).matches(".lg-toolbar-item")) return;
  // Towards the end of the line, which on a right-to-left page is the left.
  const forward = getComputedStyle(el.value!).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
  const back = forward === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
  const by = event.key === forward ? 1 : event.key === back ? -1 : 0;
  const edge = event.key === "Home" ? 0 : event.key === "End" ? -1 : null;
  if (!by && edge === null) return;
  const buttons = [...el.value!.querySelectorAll<HTMLElement>(".lg-toolbar-item:not(:disabled)")];
  const to = edge === null ? buttons[buttons.indexOf(event.target as HTMLElement) + by] : buttons.at(edge);
  if (!to) return;
  event.preventDefault();
  to.focus();
};

</script>

<template>
  <div ref="el" role="toolbar" :class="cx('lg-toolbar')" @keydown="step">
    <template v-for="(entry, index) in props.items" :key="index">
      <span v-if="entry === 'spacer'" class="lg-toolbar-spacer" />
      <ToolbarGroup v-else-if="isGroup(entry)" :items="entry" />
      <div v-else class="lg-toolbar-slot">
        <component :is="Show" v-if="isVNode(entry)" :of="entry" />
        <template v-else>{{ entry }}</template>
      </div>
    </template>
  </div>
</template>
