<script setup lang="ts">
import { computed, ref, useId, useSlots, watch } from "vue";

import { cx } from "../internal/cx";
import DialogCard from "../internal/DialogCard.vue";
import { useAhead } from "../internal/modal";

/**
 * A card of glass in the middle of the window that asks or says one thing,
 * as a macOS alert does, and holds the page until it's answered.
 */
const props = withDefaults(
  defineProps<{
    /** Whether it's open, when controlled. */
    open?: boolean;
    /** Whether it starts open, when uncontrolled. */
    defaultOpen?: boolean;
    /** What it asks or says, in a line. Names the dialog. */
    title?: string;
    /** More about it, under the title. */
    description?: string;
    /** Whether Escape or a press outside closes it. An alert that needs an answer isn't. */
    dismissible?: boolean;
  }>(),
  { defaultOpen: false, dismissible: true, open: undefined },
);
const emit = defineEmits<{ "update:open": [open: boolean]; openChange: [open: boolean] }>();

const slots = useSlots();
const dialog = ref<HTMLDialogElement | null>(null);
const id = useId();
const own = ref(props.defaultOpen);
const open = computed(() => props.open ?? own.value);
// In the page from when it opens until it has shrunk away.
const shown = ref(open.value);
watch(open, (now) => {
  if (now) shown.value = true;
});
const { ahead, drawn } = useAhead(dialog, shown, "dialog");

const ask = (next: boolean) => {
  if (props.open === undefined) own.value = next;
  emit("update:open", next);
  emit("openChange", next);
};
const left = () => {
  shown.value = false;
};
</script>

<template>
  <dialog
    ref="dialog"
    :role="props.dismissible ? undefined : 'alertdialog'"
    :aria-labelledby="props.title == null ? undefined : `${id}-title`"
    :aria-describedby="props.description == null ? undefined : `${id}-description`"
    :class="cx('lg-dialog')"
  >
    <DialogCard v-if="ahead" key="ahead" ahead :open="false" :dismissible="props.dismissible" @drawn="drawn" @left="left" @ask="ask" />
    <DialogCard v-if="shown" key="shown" :ahead="false" :open="open" :dismissible="props.dismissible" @drawn="drawn" @left="left" @ask="ask">
      <h2 v-if="props.title != null" :id="`${id}-title`" class="lg-dialog-title">{{ props.title }}</h2>
      <p v-if="props.description != null" :id="`${id}-description`" class="lg-dialog-description">{{ props.description }}</p>
      <slot />
      <div v-if="slots.actions" class="lg-dialog-actions"><slot name="actions" /></div>
    </DialogCard>
  </dialog>
</template>
