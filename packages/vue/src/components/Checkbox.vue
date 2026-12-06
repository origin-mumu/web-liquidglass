<script setup lang="ts">
import { ref, watchEffect } from "vue";

import { useControllable } from "../composables";

/** A box that's ticked or not, as a macOS checkbox. `indeterminate` is neither on nor off. */
const props = withDefaults(defineProps<{ checked?: boolean; defaultChecked?: boolean; indeterminate?: boolean; disabled?: boolean }>(), {
  defaultChecked: false,
  indeterminate: false,
  checked: undefined,
});
const emit = defineEmits<{ "update:checked": [checked: boolean]; checkedChange: [checked: boolean] }>();

const el = ref<HTMLInputElement | null>(null);
const [checked, setChecked] = useControllable(
  () => props.checked,
  props.defaultChecked,
  (next) => {
    emit("update:checked", next);
    emit("checkedChange", next);
  },
);

watchEffect(() => {
  if (el.value) el.value.indeterminate = props.indeterminate;
});
</script>

<template>
  <input
    ref="el"
    type="checkbox"
    class="lg-checkbox"
    :checked="checked"
    :disabled="disabled"
    @change="setChecked(($event.target as HTMLInputElement).checked)"
  />
</template>
