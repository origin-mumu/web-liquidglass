<script setup lang="ts">
import { computed } from "vue";

/** How far along it is, from 0 to `max`. Left out, it isn't known, and the bar keeps moving. */
const props = withDefaults(defineProps<{ value?: number; max?: number }>(), { max: 1 });

const done = computed(() => (props.value == null ? undefined : Math.min(1, Math.max(0, props.max > 0 ? props.value / props.max : 0))));
const style = computed(() => (done.value === undefined ? undefined : { "--lg-progress": done.value }));
</script>

<template>
  <div
    role="progressbar"
    :aria-valuemin="0"
    :aria-valuemax="max"
    :aria-valuenow="value == null ? undefined : Math.min(max, Math.max(0, value))"
    class="lg-progress"
    :data-indeterminate="done === undefined ? '' : undefined"
    :style="style"
  >
    <span class="lg-progress-fill" />
  </div>
</template>
