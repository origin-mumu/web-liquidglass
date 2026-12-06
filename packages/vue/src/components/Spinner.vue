<script setup lang="ts">
/** How wide it is: 16, 20 or 32 px. */
defineProps<{ size?: "sm" | "md" | "lg" }>();

const SPOKES = [0, 1, 2, 3, 4, 5, 6, 7];
</script>

<template>
  <span role="progressbar" :aria-label="$attrs['aria-labelledby'] ? undefined : 'Loading'" class="lg-spinner" :data-size="size">
    <span v-for="spoke in SPOKES" :key="spoke" aria-hidden />
  </span>
</template>
