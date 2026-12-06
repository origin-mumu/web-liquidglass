<script setup lang="ts">
import { computed, ref } from "vue";

import { usePress, useRefraction } from "../composables";

/** Which of Apple's two glasses it is. Left out, it's the one every control is made of. */
const props = defineProps<{
  variant?: "regular" | "clear";
  /** Whether it answers a press as a control's glass does. */
  interactive?: boolean;
  /** A colour that tints the glass. */
  tint?: string;
}>();

const el = ref<HTMLDivElement | null>(null);
usePress(el, () => !!props.interactive);
useRefraction(el);

const style = computed(() => (props.tint ? { "--lg-tint": props.tint } : undefined));
</script>

<template>
  <div
    ref="el"
    class="lg-glass"
    :data-variant="variant"
    :data-interactive="interactive ? '' : undefined"
    :data-tint="tint ? '' : undefined"
    :style="style"
  >
    <slot />
  </div>
</template>
