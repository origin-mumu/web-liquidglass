<script setup lang="ts">
import { inject } from "vue";

import ScrollEdges from "../internal/ScrollEdges.vue";
import { MODAL, withinModal } from "../internal/modal-context";

/** What a modal holds, which scrolls under its header when it's taller than the window. */
const modal = withinModal("ModalBody", inject(MODAL, null));
const view = modal.body;
const setView = (el: unknown) => {
  view.value = (el as HTMLDivElement | null) ?? null;
};
</script>

<template>
  <div class="lg-scroll lg-modal-scroll">
    <div :ref="setView" class="lg-modal-body">
      <slot />
    </div>
    <ScrollEdges :view="view" :bar="modal.bar" />
  </div>
</template>
