<script setup lang="ts">
/**
 * A window's title in its toolbar, as on macOS: a line of bold type, with a
 * smaller line under it if there's more to say. Too long for the room it has,
 * it's cut short.
 */
const props = defineProps<{
  /** What the window shows: a folder, a page, who a conversation is with. */
  title: string;
  /** A line under it that says more: how many items, where it is. */
  subtitle?: string | false;
}>();
</script>

<template>
  <div class="lg-toolbar-title">
    <span class="lg-toolbar-title-text">{{ props.title }}</span>
    <span v-if="props.subtitle != null && props.subtitle !== false" class="lg-toolbar-subtitle">{{ props.subtitle }}</span>
  </div>
</template>
