<script setup lang="ts">
import { onMounted, onUnmounted, onUpdated, ref, watch } from "vue";

import { AHEAD, hide, lock } from "./modal";
import { attachRefraction, type Refraction } from "./refraction";
import { createSpring } from "./spring";

/**
 * The scrim and the card of a dialog or a modal: it swells into place as it
 * comes into view, and shrinks away quicker than it came.
 */
const props = defineProps<{
  /** Whether it's only being drawn ahead of its first opening: empty, unseen, and gone once it has come in. */
  ahead: boolean;
  open: boolean;
  dismissible: boolean;
  /** A class for the card itself, as a modal's. */
  cardClass?: string;
}>();
const emit = defineEmits<{ ask: [open: boolean]; left: []; drawn: [] }>();

const card = ref<HTMLDivElement | null>(null);
const scrim = ref<HTMLDivElement | null>(null);
const shown = ref<((open: boolean) => void) | null>(null);

// Fitted once the dialog is open, not before: a card in a dialog yet to be
// shown has no size, and glass with no size comes up frosted and changes its
// material on the way in (see bend in refraction.ts).
let fitting: Refraction | null = null;
const fit = () => {
  if (card.value && !fitting) fitting = attachRefraction(card.value);
};

let frame = 0;
let stop: (() => void) | null = null;

onMounted(() => {
  const root = card.value!.closest("dialog")!;
  // Opened over another, it's the same glass on the same glass: it takes a surface of its own (see
  // [data-over]), marked before its glass is first drawn.
  if (!props.ahead && !root.open) root.toggleAttribute("data-over", root.ownerDocument.querySelector("dialog.lg-dialog[open]") != null);
});

onMounted(() => {
  const root = card.value!.closest("dialog")!;
  const panel = card.value!;
  const veil = scrim.value!;
  if (!props.ahead && !root.open) root.showModal();
  if (!props.ahead) fit();
  let leaving = false;
  let gone = false;

  // As a macOS alert, it swells into place as it comes into view, and
  // shrinks away quicker than it came.
  const spring = createSpring(0, 520, 42, (value) => {
    const t = Math.min(1, Math.max(0, value));
    panel.style.opacity = String(Math.min(1, t / 0.6));
    panel.style.transform = value === 1 ? "" : `scale(${0.92 + 0.08 * value})`;
    veil.style.opacity = String(t);
    // Gone once it can't be made out, not when the spring has crept its
    // last fraction: the page is held until then.
    if (leaving && value < 0.02 && !gone) {
      gone = true;
      if (root.open) root.close();
      emit("left");
    }
  });

  if (props.ahead) {
    const show = hide(root);
    fit();
    let step = 0;
    frame = requestAnimationFrame(function next() {
      if (step === AHEAD) return emit("drawn");
      spring.set(++step / AHEAD, true);
      frame = requestAnimationFrame(next);
    });
    stop = () => {
      cancelAnimationFrame(frame);
      spring.stop();
      show();
    };
    return;
  }

  const release = lock();
  shown.value = (now) => {
    leaving = !now;
    if (leaving) spring.tune(900, 60);
    else spring.tune(520, 42);
    spring.set(now ? 1 : 0);
  };
  spring.paint();
  shown.value(props.open);

  const cancel = (event: Event) => {
    event.preventDefault();
    if (props.dismissible && props.open) emit("ask", false);
  };
  // Closed some other way, as by a second Escape, it says so. The event
  // comes late: by then the dialog may be showing again.
  const shut = () => {
    if (gone || root.open) return;
    gone = true;
    if (props.open) emit("ask", false);
    emit("left");
  };
  // Asked once: not again by a second press or key while it's on its way out.
  const outside = () => props.dismissible && props.open && emit("ask", false);
  root.addEventListener("cancel", cancel);
  root.addEventListener("close", shut);
  veil.addEventListener("click", outside);

  stop = () => {
    shown.value = null;
    gone = true;
    spring.stop();
    root.removeEventListener("cancel", cancel);
    root.removeEventListener("close", shut);
    veil.removeEventListener("click", outside);
    release();
    if (root.open) root.close();
  };
});

onUpdated(() => fitting?.refit());

onUnmounted(() => {
  cancelAnimationFrame(frame);
  stop?.();
  stop = null;
  fitting?.stop();
  fitting = null;
});

watch(
  () => props.open,
  (now) => shown.value?.(now),
);
</script>

<template>
  <div ref="scrim" class="lg-dialog-scrim" />
  <div ref="card" :class="['lg-glass', 'lg-dialog-card', props.cardClass]">
    <slot />
  </div>
</template>
