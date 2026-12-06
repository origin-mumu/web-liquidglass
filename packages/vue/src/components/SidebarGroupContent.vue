<script setup lang="ts">
import { inject } from "vue";

import Collapse from "../internal/Collapse.vue";
import { GROUP } from "../internal/sidebar-context";

/** What a group holds under its label: a `SidebarMenu`, most often. */
const group = inject(GROUP, null);
</script>

<template>
  <Collapse v-if="group" :of="group">
    <div :id="group.content" class="lg-sidebar-group-content"><slot /></div>
  </Collapse>
  <div v-else class="lg-sidebar-group-content"><slot /></div>
</template>
