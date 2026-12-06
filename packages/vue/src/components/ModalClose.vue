<script setup lang="ts">
import { computed, inject, useSlots } from "vue";

import { cx } from "../internal/cx";
import { MODAL, withinModal } from "../internal/modal-context";
import Button from "./Button.vue";

/** A button that closes a modal. With nothing in it, the cross for its header's corner; with a label, a button as any other. */
const props = defineProps<{
  /** Which corner it takes, beside an action or at the far one. */
  side?: "near" | "far";
}>();
const emit = defineEmits<{ click: [event: MouseEvent] }>();

const modal = withinModal("ModalClose", inject(MODAL, null));
const slots = useSlots();
const cross = computed(() => !slots.default && !slots.icon);

const click = (event: MouseEvent) => {
  emit("click", event);
  if (!event.defaultPrevented) modal.close();
};
</script>

<template>
  <Button
    :class="cx(cross && 'lg-sheet-close')"
    :aria-label="cross ? 'Close' : undefined"
    :data-side="props.side"
    @click="click"
  >
    <template #icon>
      <slot name="icon">
        <svg
          v-if="cross"
          viewBox="0 0 16 16"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
        </svg>
      </slot>
    </template>
    <slot />
  </Button>
</template>
