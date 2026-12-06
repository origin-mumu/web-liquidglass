<script setup lang="ts">
import { computed, inject } from "vue";

import { WITHIN, type Disclosure } from "./sidebar-context";

// What a group or a row shows and hides: it closes by its height, and can't
// be reached while it's closed.
const props = defineProps<{ of: Disclosure }>();
const within = inject(WITHIN, null);
const open = computed(() => props.of.open || !!within?.icons);
</script>

<template>
  <div v-if="props.of.collapsible" class="lg-sidebar-collapse" :data-lg-collapsed="open ? undefined : ''">
    <slot />
  </div>
  <slot v-else />
</template>
