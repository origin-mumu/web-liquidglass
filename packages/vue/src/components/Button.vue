<script setup lang="ts">
import { onBeforeUpdate, onMounted, onUnmounted, ref, useSlots, watch } from "vue";

import { usePress, useRefraction } from "../composables";
import { createSpring, type Spring } from "../internal/spring";
import Spinner from "./Spinner.vue";

/**
 * `glass` is clear; `filled` fills it with the accent colour, for the primary
 * action. `destructive` makes it red glass, with a white label. `tint` is any
 * CSS colour. `loading` puts a Spinner in its icon's place: it keeps its look
 * and its focus, and takes no presses.
 */
const props = withDefaults(
  defineProps<{
    variant?: "glass" | "filled";
    destructive?: boolean;
    tint?: string;
    loading?: boolean;
    size?: "sm" | "md" | "lg";
    type?: "button" | "submit" | "reset";
  }>(),
  { variant: "glass", type: "button" },
);

const emit = defineEmits<{ click: [event: MouseEvent] }>();

const slots = useSlots();
const el = ref<HTMLButtonElement | null>(null);
usePress(el);
useRefraction(el);

const hasIcon = () => !!slots.icon;
const hasLabel = () => !!slots.default;
/** Its spinner slides in ahead of a label that had no icon, and out again once it's done. */
const slides = () => !hasIcon() && hasLabel();

const spin = ref<"in" | "out" | null>(props.loading ? "in" : null);
watch(
  () => props.loading,
  (loading) => {
    if (loading) spin.value = "in";
    else if (spin.value === "in") spin.value = slides() ? "out" : null;
  },
);

/** How wide it's laid out, to the fraction of a pixel, whatever a press has scaled it to. */
const widthOf = (node: HTMLElement): number => parseFloat(getComputedStyle(node).width) || node.offsetWidth;

let springs: { spin: Spring; width: Spring; spun: number; goal: number } | null = null;
let rest = "";
// What it last held, and how wide that was: read as it's about to hold
// something else, while the page still shows the old.
let shown: unknown[] | null = null;
let natural: number | null = null;
const holds = () => [props.loading, props.size, spin.value, hasIcon(), hasLabel()];

onBeforeUpdate(() => {
  const node = el.value;
  if (node && shown && holds().some((held, i) => held !== shown![i]) && !node.hasAttribute("data-morphing")) natural = widthOf(node);
});

onMounted(() => {
  const node = el.value!;
  const settle = () => {
    node.removeAttribute("data-morphing");
    node.style.width = rest;
  };
  const held = {
    spun: 1,
    goal: 0,
    spin: createSpring(1, 600, 46, (value) => {
      if (value === held.spun) {
        node.style.removeProperty("--lg-spin");
        if (!value) spin.value = spin.value === "out" ? null : spin.value;
      } else node.style.setProperty("--lg-spin", String(Math.min(1, Math.max(0, value))));
    }),
    width: createSpring(0, 600, 46, (value) => {
      if (value === held.goal) settle();
      else node.style.width = `${value}px`;
    }),
  };
  springs = held;
});

onUnmounted(() => {
  const node = el.value;
  springs?.spin.stop();
  springs?.width.stop();
  springs = null;
  if (!node) return;
  node.style.removeProperty("--lg-spin");
  if (node.hasAttribute("data-morphing")) {
    node.removeAttribute("data-morphing");
    node.style.width = rest;
  }
});

// Its spinner comes in, or goes out, on a spring of its own.
watch(
  spin,
  (now, before) => {
    const held = springs;
    if (!held || before === now || !now) return;
    held.spun = now === "in" ? 1 : 0;
    if (before === null) held.spin.set(0, true);
    held.spin.set(held.spun);
  },
  { flush: "post" },
);

// Its width eases to what it now holds, measured as it'll be once its spinner is all the way in, or out.
watch(
  holds,
  () => {
    const node = el.value;
    const held = springs;
    const before = natural;
    const first = shown === null;
    shown = holds();
    natural = null;
    if (!node || !held || first || (before === null && !node.hasAttribute("data-morphing"))) return;

    const moving = node.hasAttribute("data-morphing");
    const from = moving ? widthOf(node) : before!;
    if (moving) node.style.width = rest;
    else rest = node.style.width;
    const spun = node.style.getPropertyValue("--lg-spin");
    if (spin.value) node.style.setProperty("--lg-spin", spin.value === "out" ? "0" : "1");
    const to = widthOf(node);
    if (spun) node.style.setProperty("--lg-spin", spun);
    else node.style.removeProperty("--lg-spin");

    if (!to || !from || from === to) {
      if (moving) {
        held.goal = to;
        held.width.set(to, true);
      }
      return;
    }
    node.setAttribute("data-morphing", "");
    node.style.width = `${from}px`;
    held.goal = to;
    if (!moving) held.width.set(from, true);
    held.width.set(to);
  },
  { flush: "post" },
);
</script>

<template>
  <button
    ref="el"
    :type="type"
    class="lg-glass lg-button"
    :data-icon="spin ? (hasLabel() ? '' : 'only') : hasIcon() ? (hasLabel() ? '' : 'only') : undefined"
    :data-variant="variant === 'glass' ? undefined : variant"
    :data-destructive="destructive ? '' : undefined"
    :data-tint="tint ? '' : undefined"
    :data-size="size"
    :data-loading="loading ? '' : undefined"
    :aria-busy="loading || undefined"
    :aria-disabled="loading || undefined"
    :style="tint ? { '--lg-tint': tint } : undefined"
    @click="loading ? $event.preventDefault() : emit('click', $event)"
  >
    <Spinner v-if="spin" size="sm" aria-hidden class="lg-button-spinner" :data-slide="slides() ? '' : undefined" />
    <slot v-else name="icon" />
    <slot />
  </button>
</template>
