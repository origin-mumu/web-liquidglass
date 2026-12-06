<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useAttrs } from "vue";

import { useControllable, useRefraction } from "../composables";
import { cx } from "../internal/cx";
import type { SelectItem } from "../internal/select";

defineOptions({ inheritAttrs: false });

/**
 * A button of glass that shows one choice and pops up the rest, as a macOS
 * pop-up button. The list is the browser's own, so it's the system's on a
 * phone, and it labels and submits as a select.
 */
const props = withDefaults(
  defineProps<{
    items: SelectItem[];
    value?: string;
    defaultValue?: string;
    disabled?: boolean;
    name?: string;
    /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
    size?: "sm" | "md" | "lg";
  }>(),
  {},
);
const emit = defineEmits<{ "update:value": [value: string]; valueChange: [value: string] }>();

const attrs = useAttrs();
const root = ref<HTMLSpanElement | null>(null);
const select = ref<HTMLSelectElement | null>(null);
useRefraction(root);

const initial = computed(() => props.defaultValue ?? props.items[0]?.value ?? "");
const [value, setValue] = useControllable<string>(
  () => props.value,
  initial.value,
  (next) => {
    emit("update:value", next);
    emit("valueChange", next);
  },
);

const rootAttrs = computed(() => ({ class: attrs.class as string | undefined, style: attrs.style as string | undefined }));
const selectAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs;
  return rest;
});

onMounted(() => {
  // A form's reset puts the browser's select back to its first option without
  // a word: it's put back to what it started as, and says so.
  const node = select.value!;
  const form = node.form;
  if (!form) return;
  const reset = () =>
    // Once the form has reset it.
    setTimeout(() => {
      if (value.value !== initial.value) setValue(initial.value);
      node.value = initial.value;
    });
  form.addEventListener("reset", reset);
  onUnmounted(() => form.removeEventListener("reset", reset));
});
</script>

<template>
  <span
    ref="root"
    :class="cx('lg-glass lg-select', rootAttrs.class)"
    :style="rootAttrs.style"
    :data-disabled="disabled ? '' : undefined"
    :data-size="size"
  >
    <select ref="select" v-bind="selectAttrs" :value="value" :disabled="disabled" :name="name" @change="setValue(($event.target as HTMLSelectElement).value)">
      <option v-for="item in items" :key="item.value" :value="item.value" :disabled="item.disabled">{{ item.label }}</option>
    </select>
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m5 6.5 3-3 3 3M5 9.5l3 3 3-3" /></svg>
  </span>
</template>
