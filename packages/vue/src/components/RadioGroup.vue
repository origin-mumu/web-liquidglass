<script setup lang="ts">
import { computed, useId } from "vue";

import { useControllable } from "../composables";
import { cx } from "../internal/cx";
import type { RadioGroupItem } from "../internal/radio-group";

/** A choice of one from a few, as macOS radio buttons. They're the browser's own, so the arrows move the choice and a form submits it. */
const props = withDefaults(
  defineProps<{
    items: RadioGroupItem[];
    /** The chosen item's `value`, or `null` for none. */
    value?: string | null;
    defaultValue?: string | null;
    /** The name its value is submitted under in a form. */
    name?: string;
    disabled?: boolean;
    /** Whether its items run down the page or across it. */
    orientation?: "vertical" | "horizontal";
  }>(),
  { defaultValue: null, orientation: "vertical" },
);
const emit = defineEmits<{ "update:value": [value: string]; valueChange: [value: string] }>();

const own = useId();
const [value, setValue] = useControllable<string | null, string>(
  () => props.value ?? undefined,
  props.defaultValue,
  (next) => {
    emit("update:value", next);
    emit("valueChange", next);
  },
);

const groupName = computed(() => props.name ?? own);
</script>

<template>
  <div
    role="radiogroup"
    :aria-orientation="orientation"
    :class="cx('lg-radio-group')"
    :data-orientation="orientation"
  >
    <label v-for="item in items" :key="item.value" class="lg-radio" :data-disabled="disabled || item.disabled ? '' : undefined">
      <input
        type="radio"
        :name="groupName"
        :value="item.value"
        :checked="item.value === value"
        :disabled="disabled || item.disabled"
        @change="setValue(item.value)"
      />
      <span>{{ item.label }}</span>
    </label>
  </div>
</template>
