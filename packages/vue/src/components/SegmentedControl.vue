<script setup lang="ts">
import type { Component } from "vue";

import Segments from "../internal/Segments.vue";
import type { SegmentItem } from "../internal/segments";

/**
 * A choice between a few options, as iOS 26's segmented control: a thumb on a
 * track that, held or dragged, lifts into a lens over the labels.
 */
const props = defineProps<{
  items: SegmentItem[];
  /** The selected segment's `value`, or `null` for none. */
  value?: string | null;
  defaultValue?: string | null;
  /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
  size?: "sm" | "md" | "lg";
  link?: Component | string;
}>();
const emit = defineEmits<{ "update:value": [value: string]; valueChange: [value: string] }>();
</script>

<template>
  <Segments
    kind="segmented"
    v-bind="$attrs"
    :items="props.items"
    :value="props.value"
    :default-value="props.defaultValue"
    :data-size="props.size"
    @update:value="emit('update:value', $event)"
    @value-change="emit('valueChange', $event)"
  />
</template>
