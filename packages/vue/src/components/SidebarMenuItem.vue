<script setup lang="ts">
import { provide } from "vue";

import Chevron from "../internal/Chevron.vue";
import { ITEM } from "../internal/sidebar-context";
import { useDisclosure } from "../internal/useDisclosure";

/**
 * One row of a menu: a `SidebarMenuButton`, and beside it a badge or an
 * action. With `collapsible`, it gets a chevron that shows and hides the
 * `SidebarMenuSub` under it.
 */
const props = withDefaults(
  defineProps<{
    collapsible?: boolean;
    defaultOpen?: boolean;
    open?: boolean;
  }>(),
  { defaultOpen: true, open: undefined },
);
const emit = defineEmits<{ "update:open": [open: boolean]; openChange: [open: boolean] }>();

const disclosure = useDisclosure(
  () => props,
  (next) => {
    emit("update:open", next);
    emit("openChange", next);
  },
);
provide(ITEM, disclosure);
</script>

<template>
  <li class="lg-sidebar-menu-item" :data-open="disclosure.collapsible && disclosure.open ? '' : undefined">
    <slot />
    <button
      v-if="disclosure.collapsible"
      type="button"
      class="lg-sidebar-menu-disclosure"
      tabindex="-1"
      :aria-labelledby="disclosure.label"
      :aria-expanded="disclosure.open"
      :aria-controls="disclosure.content"
      @click="disclosure.toggle()"
    >
      <Chevron />
    </button>
  </li>
</template>
