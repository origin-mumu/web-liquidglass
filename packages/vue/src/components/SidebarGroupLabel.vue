<script setup lang="ts">
import { inject } from "vue";

import Chevron from "../internal/Chevron.vue";
import { cx } from "../internal/cx";
import { GROUP } from "../internal/sidebar-context";

/** A group's heading. In a collapsible group it's the button that shows and hides the group's content. */
const props = defineProps<{ class?: string }>();
const emit = defineEmits<{ click: [event: MouseEvent] }>();

const group = inject(GROUP, null);
const click = (event: MouseEvent) => {
  emit("click", event);
  if (!event.defaultPrevented) group?.toggle();
};
</script>

<template>
  <div v-if="!group?.collapsible" :id="group?.label" :class="cx('lg-sidebar-group-label', props.class)" @click="click">
    <slot />
  </div>
  <button
    v-else
    type="button"
    :id="group.label"
    :class="cx('lg-sidebar-group-label', props.class)"
    data-lg-sidebar-row=""
    :aria-expanded="group.open"
    :aria-controls="group.content"
    @click="click"
  >
    <span><slot /></span>
    <Chevron />
  </button>
</template>
