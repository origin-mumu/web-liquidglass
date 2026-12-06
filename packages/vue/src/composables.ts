import { computed, onMounted, onUnmounted, onUpdated, ref, watch, type Ref } from "vue";

import { attachPress } from "./internal/press";
import { attachRefraction, type Refraction } from "./internal/refraction";

/**
 * Bends what's behind the glass in `el`, and paints its rim: the same engine
 * the React package runs, fitted again after each render.
 */
export function useRefraction(el: Ref<HTMLElement | null>, selection = false, bendsBackdrop = true): void {
  let fitting: Refraction | null = null;
  onMounted(() => {
    if (el.value) fitting = attachRefraction(el.value, selection, bendsBackdrop);
  });
  onUpdated(() => fitting?.refit());
  onUnmounted(() => {
    fitting?.stop();
    fitting = null;
  });
}

/** Answers a press: lit under the pointer, grown, and flexed after a drag. */
export function usePress(el: Ref<HTMLElement | null>, active: () => boolean = () => true): void {
  let stop: (() => void) | null = null;
  const start = () => {
    stop?.();
    stop = null;
    if (el.value && active()) stop = attachPress(el.value);
  };
  onMounted(start);
  watch(active, start, { flush: "post" });
  onUnmounted(() => {
    stop?.();
    stop = null;
  });
}

/**
 * A value the component may own or be given, as React's `useControllable`:
 * `value` wins while it's given, and `onChange` is told of every change.
 */
export function useControllable<T, S = T>(value: () => T | undefined, defaultValue: T, onChange: (next: S) => void) {
  const own = ref(defaultValue) as Ref<T>;
  const given = computed(() => value() !== undefined);
  const current = computed(() => (given.value ? (value() as T) : own.value));
  const set = (next: S) => {
    if (!given.value) own.value = next as unknown as T;
    onChange(next);
  };
  return [current, set] as const;
}
