<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";

import { useControllable, usePress, useRefraction } from "../composables";
import { cx } from "../internal/cx";

/**
 * Two buttons on one piece of glass that take a number down or up a step.
 * It shows no number itself: put the value beside it.
 */
const props = withDefaults(
  defineProps<{
    value?: number;
    defaultValue?: number;
    min?: number;
    max?: number;
    /** How much a press adds or takes away. */
    step?: number;
    /** The name its value is submitted under in a form. */
    name?: string;
    disabled?: boolean;
    /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
    size?: "sm" | "md" | "lg";
  }>(),
  { defaultValue: 0, min: -Infinity, max: Infinity, step: 1 },
);
const emit = defineEmits<{ "update:value": [value: number]; valueChange: [value: number] }>();

const root = ref<HTMLDivElement | null>(null);
usePress(root);
useRefraction(root);

const [value, setValue] = useControllable<number>(
  () => props.value,
  props.defaultValue,
  (next) => {
    emit("update:value", next);
    emit("valueChange", next);
  },
);

// Stepped in whole steps, so 0.1 three times is 0.3 and not a hair over.
const places = (String(props.step).split(".")[1] ?? "").length;
const by = (direction: 1 | -1) => {
  const next = Math.min(props.max, Math.max(props.min, Number((value.value + direction * props.step).toFixed(places))));
  if (next !== value.value) setValue(next);
};

// Held, a button keeps stepping: after a pause, then ten times a second.
let held = 0;
const release = () => {
  clearTimeout(held);
  clearInterval(held);
};
const hold = (direction: 1 | -1) => (event: PointerEvent) => {
  if (event.button !== 0) return;
  release();
  held = window.setTimeout(() => {
    held = window.setInterval(() => by(direction), 100);
  }, 450);
};

onMounted(() => {
  // A form's reset passes a hidden input by: it's put back to what it started as.
  const form = root.value!.closest("form");
  if (!form || props.name == null) return;
  const reset = () => {
    if (value.value !== props.defaultValue) setValue(props.defaultValue);
  };
  form.addEventListener("reset", reset);
  onUnmounted(() => form.removeEventListener("reset", reset));
});

onUnmounted(release);

// A press that starts a step is the one the browser's own click also hears:
// only a keyboard's click (detail 0) steps again.
const press = (direction: 1 | -1, spent: boolean) => (event: PointerEvent) => {
  if (event.button !== 0 || spent || props.disabled) return;
  by(direction);
  hold(direction)(event);
};
const clicked = (direction: 1 | -1) => (event: MouseEvent) => {
  if (event.detail === 0) by(direction);
};

const spent = (direction: 1 | -1) => (direction < 0 ? value.value <= props.min : value.value >= props.max);

watch(
  () => props.disabled,
  () => release(),
);
</script>

<template>
  <div ref="root" role="group" :class="cx('lg-glass lg-stepper')" :data-disabled="disabled ? '' : undefined" :data-size="size">
    <button
      type="button"
      aria-label="Decrease"
      :aria-disabled="spent(-1) || undefined"
      :disabled="disabled"
      @click="clicked(-1)"
      @pointerdown="press(-1, spent(-1))"
      @pointerup="release"
      @pointerleave="release"
      @pointercancel="release"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9" /></svg>
    </button>
    <button
      type="button"
      aria-label="Increase"
      :aria-disabled="spent(1) || undefined"
      :disabled="disabled"
      @click="clicked(1)"
      @pointerdown="press(1, spent(1))"
      @pointerup="release"
      @pointerleave="release"
      @pointercancel="release"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9" /></svg>
    </button>
    <!-- It shows no number, but says it as it changes to those who can't see the one beside it. -->
    <output class="lg-stepper-value" aria-live="polite">{{ value }}</output>
    <input v-if="name != null" type="hidden" :name="name" :value="value" :disabled="disabled" />
  </div>
</template>
