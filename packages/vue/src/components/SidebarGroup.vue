<script setup lang="ts">
import { provide } from "vue";

import { GROUP } from "../internal/sidebar-context";
import { useDisclosure } from "../internal/useDisclosure";

/** A section of the sidebar: a `SidebarGroupLabel` over a `SidebarGroupContent`. With `collapsible`, its label shows and hides its content. */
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
provide(GROUP, disclosure);
</script>

<template>
  <div class="lg-sidebar-group" :data-open="disclosure.open ? '' : undefined"><slot /></div>
</template>
