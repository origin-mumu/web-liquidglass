<script setup lang="ts">
import { computed, ref } from "vue";

import { useRefraction } from "../composables";

// The label of a row that's down to its icon, shown beside it while the
// pointer or the keyboard is on it.
const props = defineProps<{ of: HTMLElement }>();

const el = ref<HTMLDivElement | null>(null);
useRefraction(el);

const style = computed(() => {
  const box = props.of.getBoundingClientRect();
  const rtl = getComputedStyle(props.of).direction === "rtl";
  const end = props.of.closest(".lg-sidebar")?.getAttribute("data-side") === "end";
  const out: Record<string, string> = { top: `${box.top + box.height / 2}px` };
  if (rtl !== end) out.right = `${window.innerWidth - box.left + 10}px`;
  else out.left = `${box.right + 10}px`;
  return out;
});
</script>

<template>
  <Teleport to="body">
    <div ref="el" role="tooltip" class="lg-glass lg-sidebar-tooltip" :style="style"><slot /></div>
  </Teleport>
</template>
