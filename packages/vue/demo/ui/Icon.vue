<script setup lang="ts">
import { computed } from "vue";

import { GLYPHS, type IconName } from "../icons";

/** A glyph from the demo's own set, drawn in a 16px box. Its root is the `<svg>` itself, so a sidebar row takes it as its icon. */
const props = defineProps<{ name: IconName }>();

const glyph = computed(() => GLYPHS[props.name]);
</script>

<template>
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    stroke-width="1.3"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    v-html="glyph"
  />
</template>
