<script setup lang="ts">
import Input from "./Input.vue";

/** An `Input` for searching: a magnifier icon, a "Search" placeholder and, once it has text, a button that clears it. */
const props = withDefaults(defineProps<{ icon?: unknown; placeholder?: string }>(), { placeholder: "Search" });

const magnifier = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7.25" r="4.6" /><path d="m10.4 10.65 3.1 3.1" /></svg>`;
</script>

<template>
  <Input v-bind="$attrs" type="search" :icon="props.icon ?? magnifier" :placeholder="props.placeholder" />
</template>
