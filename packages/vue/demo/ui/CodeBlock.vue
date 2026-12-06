<script setup lang="ts">
import { onUnmounted, ref } from "vue";

/** An example's source, with a button that copies it. */
const props = defineProps<{ code: string }>();

const copied = ref(false);
let timer = 0;

const copy = async () => {
  try {
    await navigator.clipboard.writeText(props.code);
  } catch {
    // A browser that won't: the source is there to be read.
    return;
  }
  copied.value = true;
  clearTimeout(timer);
  timer = window.setTimeout(() => (copied.value = false), 1400);
};

onUnmounted(() => clearTimeout(timer));
</script>

<template>
  <div class="code">
    <pre><code>{{ props.code }}</code></pre>
    <button class="code-copy" type="button" @click="copy">{{ copied ? "已复制" : "复制" }}</button>
  </div>
</template>
