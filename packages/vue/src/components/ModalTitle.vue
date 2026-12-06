<script setup lang="ts">
import { inject } from "vue";

import { MODAL, withinModal } from "../internal/modal-context";

/** What a modal is for, in the middle of its header. Names the modal. */
const modal = withinModal("ModalTitle", inject(MODAL, null));
</script>

<template>
  <h2 :id="modal.title" class="lg-sheet-title"><slot /></h2>
</template>
