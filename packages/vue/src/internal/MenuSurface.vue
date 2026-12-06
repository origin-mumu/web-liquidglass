<script setup lang="ts">
import { ref } from "vue";

import { useRefraction } from "../composables";

// A menu card's glass, there only while the menu is: it bends what's behind
// it as any glass does (see refraction.ts).
const el = ref<HTMLSpanElement | null>(null);
useRefraction(el);
</script>

<template>
  <span ref="el" class="lg-glass lg-menu-surface" aria-hidden />
</template>
