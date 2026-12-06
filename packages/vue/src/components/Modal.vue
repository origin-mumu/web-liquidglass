<script setup lang="ts">
import { computed, h, provide, ref, useId, useSlots, watch, type VNode } from "vue";

import { cx } from "../internal/cx";
import DialogCard from "../internal/DialogCard.vue";
import Show from "../internal/Show";
import { useAhead } from "../internal/modal";
import { MODAL, type ModalWithin } from "../internal/modal-context";
import ModalAction from "./ModalAction.vue";
import ModalBody from "./ModalBody.vue";
import ModalClose from "./ModalClose.vue";
import ModalFooter from "./ModalFooter.vue";
import ModalHeader from "./ModalHeader.vue";
import ModalTitle from "./ModalTitle.vue";

/**
 * A panel of glass in the middle of the window for whatever a page needs to
 * ask for at length, as a form: it holds the page until it's closed, and
 * what it holds scrolls when it's taller than the window.
 */
const props = withDefaults(
  defineProps<{
    /** Whether it's open, when controlled. */
    open?: boolean;
    /** Whether it starts open, when uncontrolled. */
    defaultOpen?: boolean;
    /** What it's for, in its top bar. Names the modal. */
    title?: string;
    /** A button in its top corner that closes it. Left out with `false`. */
    closeButton?: boolean;
    /** Whether Escape or a press outside closes it. Its close button always does. */
    dismissible?: boolean;
    /** The size of every Button, Input, Select, Stepper and Segmented Control inside that sets none: `sm` 28, `md` 32 or `lg` 40 px. */
    size?: "sm" | "md" | "lg";
  }>(),
  { defaultOpen: false, closeButton: true, dismissible: true, open: undefined },
);
const emit = defineEmits<{ "update:open": [open: boolean]; openChange: [open: boolean] }>();

const slots = useSlots();
const dialog = ref<HTMLDialogElement | null>(null);
const body = ref<HTMLDivElement | null>(null);
const id = useId();
const own = ref(props.defaultOpen);
const open = computed(() => props.open ?? own.value);
// In the page from when it opens until it has shrunk away.
const shown = ref(open.value);
watch(open, (now) => {
  if (now) shown.value = true;
});
const { ahead, drawn } = useAhead(dialog, shown, "modal");

const ask = (next: boolean) => {
  if (props.open === undefined) own.value = next;
  emit("update:open", next);
  emit("openChange", next);
};
const left = () => {
  shown.value = false;
};

const held = computed<VNode[]>(() => slots.default?.() ?? []);

// Its parts, where they're given as such: a header for the bar its props would make, a footer for `#footer`, and a
// body for everything else it holds.
const headerNode = computed<VNode | null>(() => {
  const own = held.value.find((node) => node.type === ModalHeader);
  if (own) return own;
  if (props.title == null && !props.closeButton && !slots.action) return null;
  return h(ModalHeader, null, {
    default: () => [
      props.title != null ? h(ModalTitle, null, { default: () => props.title }) : null,
      props.closeButton ? h(ModalClose, { side: slots.action ? "near" : "far" }) : null,
      slots.action ? h(ModalAction, null, { default: slots.action }) : null,
    ],
  });
});
const footerNode = computed<VNode | null>(() => {
  const own = held.value.find((node) => node.type === ModalFooter);
  if (own) return own;
  return slots.footer ? h(ModalFooter, null, { default: slots.footer }) : null;
});
const bodyNode = computed<VNode>(() => {
  const own = held.value.find((node) => node.type === ModalBody);
  if (own) return own;
  return h(ModalBody, null, {
    default: () => held.value.filter((node) => node.type !== ModalHeader && node.type !== ModalFooter),
  });
});

const named = computed(() => !!props.title || held.value.some((node) => node.type === ModalTitle));

const within: ModalWithin = {
  title: `${id}-title`,
  body,
  get bar() {
    return headerNode.value != null;
  },
  close: () => {
    if (open.value) ask(false);
  },
};
provide(MODAL, within);
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="named ? undefined : `${id}-title`"
    :class="cx('lg-dialog lg-modal')"
    :data-size="props.size"
  >
    <DialogCard v-if="ahead" key="ahead" ahead :open="false" :dismissible="props.dismissible" card-class="lg-modal-card" @drawn="drawn" @left="left" @ask="ask">
      <span class="lg-ahead-thumb" aria-hidden="true" />
    </DialogCard>
    <DialogCard
      v-if="shown"
      key="shown"
      :ahead="false"
      :open="open"
      :dismissible="props.dismissible"
      card-class="lg-modal-card"
      @drawn="drawn"
      @left="left"
      @ask="ask"
    >
      <!-- The bar comes last though it's drawn first, as a sheet's: focus goes to what the modal holds. -->
      <component :is="Show" :of="bodyNode" />
      <component :is="Show" v-if="footerNode" :of="footerNode" />
      <component :is="Show" v-if="headerNode" :of="headerNode" />
    </DialogCard>
  </dialog>
</template>
