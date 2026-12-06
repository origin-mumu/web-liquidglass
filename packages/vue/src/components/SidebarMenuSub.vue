<script setup lang="ts">
import { inject } from "vue";

import Collapse from "../internal/Collapse.vue";
import { ITEM } from "../internal/sidebar-context";

/** The rows under a row, set in from it. Its `SidebarMenuItem` shows and hides it when that's `collapsible`. */
const item = inject(ITEM, null);
</script>

<template>
  <Collapse v-if="item" :of="item">
    <ul :id="item.content" class="lg-sidebar-menu-sub"><slot /></ul>
  </Collapse>
  <ul v-else class="lg-sidebar-menu-sub"><slot /></ul>
</template>
