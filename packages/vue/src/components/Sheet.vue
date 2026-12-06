<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";

import { cx } from "../internal/cx";
import { useAhead } from "../internal/modal";
import type { SheetSnapPoint } from "../internal/sheet";
import SheetPanel from "../internal/SheetPanel.vue";

/**
 * A sheet of glass that slides up over the page from its bottom edge, as
 * iOS 26's does: dragged between the heights it rests at, and down to close.
 */
const props = withDefaults(
  defineProps<{
    /** Whether it's open, when controlled. */
    open?: boolean;
    /** Whether it starts open, when uncontrolled. */
    defaultOpen?: boolean;
    /** The heights it rests at, least first: its own height, in pixels or as a fraction of the window's. Without any, it's as tall as what it holds. */
    snapPoints?: SheetSnapPoint[];
    /** The snap point it rests at, when controlled. Starts at the first. */
    activeSnapPoint?: SheetSnapPoint | null;
    /** Whether a drag down, Escape or a press outside closes it. */
    dismissible?: boolean;
    /** The snap point, by its place in `snapPoints`, from which the page behind dims: below it the page stays clear. Left out, it dims at the tallest, as an iPad's sheet does; 0 dims it at every height. */
    fadeFromIndex?: number;
    /** Whether it shows a grabber along its top edge. */
    handle?: boolean;
    /** Its name, centred in a bar along its top. It labels the sheet, unless an `aria-label` does. */
    title?: string;
    /** Whether it has a button to close it, as a pointer wants: at the top's far corner, or its near one when there's an `action`, as iPadOS has it. It closes one that isn't `dismissible` too. */
    closeButton?: boolean;
    /** Whether it spans the window's bottom edge, as vaul's drawer. Otherwise it's a narrow panel a little in from the edges, rounded all the way round, as iOS 26's. */
    fullWidth?: boolean;
  }>(),
  { defaultOpen: false, dismissible: true, handle: true, fullWidth: false, closeButton: false, open: undefined },
);
const emit = defineEmits<{
  "update:open": [open: boolean];
  openChange: [open: boolean];
  "update:activeSnapPoint": [snapPoint: SheetSnapPoint | null];
  activeSnapPointChange: [snapPoint: SheetSnapPoint | null];
}>();

const dialog = ref<HTMLDialogElement | null>(null);
const own = ref(props.defaultOpen);
const open = computed(() => props.open ?? own.value);
// In the page from when it opens until it has slid away.
const shown = ref(open.value);
watch(open, (now) => {
  if (now) shown.value = true;
});
const { ahead, drawn } = useAhead(dialog, shown, "sheet");
const titleId = useId();

const ask = (next: boolean) => {
  if (props.open === undefined) own.value = next;
  emit("update:open", next);
  emit("openChange", next);
};
const left = () => {
  shown.value = false;
};
const snap = (point: SheetSnapPoint | null) => {
  emit("update:activeSnapPoint", point);
  emit("activeSnapPointChange", point);
};
</script>

<template>
  <dialog
    ref="dialog"
    :class="cx('lg-sheet')"
    :aria-labelledby="props.title != null && shown && $attrs['aria-label'] === undefined ? titleId : undefined"
  >
    <SheetPanel
      v-if="shown || ahead"
      :key="shown ? 'shown' : 'ahead'"
      :ahead="!shown"
      :open="open"
      :snap-points="props.snapPoints"
      :active-snap-point="props.activeSnapPoint"
      :dismissible="props.dismissible"
      :fade-from-index="props.fadeFromIndex"
      :handle="props.handle"
      :full-width="props.fullWidth"
      :title="shown ? props.title : undefined"
      :title-id="titleId"
      :close-button="props.closeButton"
      :points="props.snapPoints?.join() ?? ''"
      @ask="ask"
      @left="left"
      @drawn="drawn"
      @snap="snap"
    >
      <template v-if="shown"><slot /></template>
      <template v-if="$slots.action" #action><slot name="action" /></template>
    </SheetPanel>
  </dialog>
</template>
