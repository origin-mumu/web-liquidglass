<script setup lang="ts">
import { computed } from "vue";

import type { MenuEntry } from "./menu-rows";

/** What a menu's card lists, over the plate that lights the row under the pointer. */
const props = defineProps<{ items: MenuEntry[] }>();

// As in a macOS menu, one icon gives every row the icons' column.
const icons = computed(() => props.items.some((item) => item !== "separator" && item.icon != null));
const asString = (icon: unknown): icon is string => typeof icon === "string";
</script>

<template>
  <template v-for="(item, index) in items" :key="index">
    <div v-if="item === 'separator'" role="separator" class="lg-menu-separator" />
    <button
      v-else
      type="button"
      role="menuitem"
      class="lg-menu-item"
      :data-index="index"
      :data-destructive="item.destructive ? '' : undefined"
      :disabled="item.disabled"
    >
      <span v-if="icons" class="lg-menu-icon" aria-hidden>
        <span v-if="asString(item.icon)" v-html="item.icon" />
        <component :is="item.icon" v-else-if="item.icon" />
      </span>
      {{ item.label }}
    </button>
  </template>
</template>
