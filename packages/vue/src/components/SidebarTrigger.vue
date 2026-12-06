<script setup lang="ts">
import { computed, inject, onMounted, onUnmounted, ref } from "vue";

import { cx } from "../internal/cx";
import { SIDEBAR, WITHIN } from "../internal/sidebar-context";
import Button from "./Button.vue";

const sidebarIcon = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><rect x="2.25" y="3.75" width="13.5" height="10.5" rx="2.75" /><path d="M6.75 3.75v10.5" /></svg>`;

/**
 * A glass button that shows and hides the sidebar. In the sidebar's header it's
 * the window's own: it rides the panel's corner as that slides away and stops
 * at the content's. In the content's toolbar it stays where it is.
 */
const props = defineProps<{ icon?: unknown }>();
const emit = defineEmits<{ click: [event: MouseEvent] }>();

const shared = inject(SIDEBAR, null);
const within = inject(WITHIN, null);
const icon = computed(() => props.icon ?? sidebarIcon);
const own = computed(() => within?.bar !== undefined);
const shown = computed(() => (shared?.isMobile ? shared.openMobile : !!shared?.open));
const released = ref<(() => void) | null>(null);

onMounted(() => {
  if (own.value && within?.claim) released.value = within.claim();
});
onUnmounted(() => {
  released.value?.();
  released.value = null;
});

const click = (event: MouseEvent) => {
  emit("click", event);
  if (!event.defaultPrevented) shared?.toggleSidebar();
};
</script>

<template>
  <span v-if="own" class="lg-sidebar-trigger-slot" aria-hidden />
  <Teleport v-if="own && within?.bar" :to="within.bar">
    <Button :aria-label="'Toggle Sidebar'" :aria-controls="shared?.id" :aria-expanded="shown" :class="cx('lg-sidebar-trigger')" @click="click">
      <template #icon>
        <span v-if="typeof icon === 'string'" v-html="icon" />
        <component :is="icon" v-else />
      </template>
    </Button>
  </Teleport>
  <Button
    v-else-if="!own"
    :aria-label="'Toggle Sidebar'"
    :aria-controls="shared?.id"
    :aria-expanded="shown"
    :class="cx('lg-sidebar-trigger')"
    @click="click"
  >
    <template #icon>
      <span v-if="typeof icon === 'string'" v-html="icon" />
      <component :is="icon" v-else />
    </template>
  </Button>
</template>
