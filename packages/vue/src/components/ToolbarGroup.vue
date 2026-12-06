<script setup lang="ts">
import { ref } from "vue";

import { usePress, useRefraction } from "../composables";

/** A group of a toolbar's buttons, on one piece of glass. */
const props = defineProps<{
  items: { label: string; icon?: unknown; onSelect?: () => void; href?: string; target?: string; disabled?: boolean; pressed?: boolean }[];
}>();

const el = ref<HTMLDivElement | null>(null);
usePress(el);
useRefraction(el);
</script>

<template>
  <div ref="el" role="group" class="lg-glass lg-toolbar-group">
    <template v-for="(item, index) in props.items" :key="index">
      <a
        v-if="item.href != null && !item.disabled"
        :href="item.href"
        :target="item.target"
        :rel="item.target === '_blank' ? 'noopener' : undefined"
        :draggable="false"
        class="lg-toolbar-item"
        :aria-label="item.icon == null ? undefined : item.label"
        :title="item.icon == null ? undefined : item.label"
        @click="item.onSelect?.()"
      >
        <span v-if="typeof item.icon === 'string'" v-html="item.icon" />
        <component :is="item.icon" v-else-if="item.icon != null" />
        <template v-else>{{ item.label }}</template>
      </a>
      <button
        v-else
        type="button"
        class="lg-toolbar-item"
        :aria-pressed="item.pressed"
        :disabled="item.disabled"
        :aria-label="item.icon == null ? undefined : item.label"
        :title="item.icon == null ? undefined : item.label"
        @click="item.onSelect?.()"
      >
        <span v-if="typeof item.icon === 'string'" v-html="item.icon" />
        <component :is="item.icon" v-else-if="item.icon != null" />
        <template v-else>{{ item.label }}</template>
      </button>
    </template>
  </div>
</template>
