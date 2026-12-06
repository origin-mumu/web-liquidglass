<script setup lang="ts">
import type { Component } from "vue";

import Segments from "../internal/Segments.vue";
import type { SegmentItem } from "../internal/segments";

/**
 * A row of tabs on glass, as iOS 26's tab bar: the selection springs between
 * them, follows a drag, and lifts into a lens while held. Tabs with an `href`
 * are links, and the bar is then navigation.
 */
const props = defineProps<{
  items: SegmentItem[];
  /** The selected tab's `value`, or `null` for none. */
  value?: string | null;
  defaultValue?: string | null;
  /** The component used for tabs with an `href`, such as a router's link. */
  link?: Component | string;
}>();
const emit = defineEmits<{ "update:value": [value: string]; valueChange: [value: string] }>();
</script>

<template>
  <Segments
    kind="tab-bar"
    v-bind="$attrs"
    :items="props.items"
    :value="props.value"
    :default-value="props.defaultValue"
    :link="props.link"
    @update:value="emit('update:value', $event)"
    @value-change="emit('valueChange', $event)"
  />
</template>
