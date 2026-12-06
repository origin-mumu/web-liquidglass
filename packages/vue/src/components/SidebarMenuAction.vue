<script setup lang="ts">
import { cx } from "../internal/cx";

/** A small button at a row's far end, apart from the row's own: to eject a disk, say. Give it an `aria-label`. */
const props = defineProps<{
  /** Shows it only while the pointer or the keyboard is on its row. */
  showOnHover?: boolean;
}>();
</script>

<template>
  <button type="button" :class="cx('lg-sidebar-menu-action')" :data-hover="props.showOnHover ? '' : undefined"><slot /></button>
</template>
