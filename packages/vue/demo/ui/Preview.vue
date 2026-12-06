<script setup lang="ts">
import { computed, ref } from "vue";

import { SegmentedControl } from "../../src";
import { WALLPAPER_NAMES, WALLPAPERS, type Scene } from "../backdrops";
import CodeBlock from "./CodeBlock.vue";

/**
 * A live example over a backdrop, with its source underneath, as the docs
 * site's: the tabs swap the two, the swatches swap the picture the glass
 * bends, and the sun and the moon swap the material it's made of — glass
 * takes its colours from the theme it's in, so a card is dark or light
 * whatever it's over.
 */
const props = withDefaults(
  defineProps<{
    code: string;
    /** The picture it opens over. */
    scene?: Scene;
    /** How tall the stage is, in px. */
    height?: number;
    /** The example is a whole window: it fills the stage, over its own content rather than a backdrop. */
    bleed?: boolean;
    /** The pictures it isn't offered over. */
    without?: Scene[];
  }>(),
  { scene: "sonoma", height: 320 },
);

const ALL: Scene[] = [...WALLPAPER_NAMES, "plain"];
const scenes = computed<Scene[]>(() => ALL.filter((name) => !props.without?.includes(name)));
const scene = ref<Scene>(props.scene);
const tab = ref<"preview" | "code">("preview");
const theme = ref<"light" | "dark">("light");

const sun = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="3.1" /><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1"/></svg>`;
const moon = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M13.2 9.7A5.7 5.7 0 0 1 6.3 2.8a5.7 5.7 0 1 0 6.9 6.9Z"/></svg>`;

const nameOf = (name: Scene) => (name === "plain" ? "纯色" : WALLPAPERS[name].title);
const thumbOf = (name: Scene) => (name === "plain" ? undefined : { backgroundImage: `url(${WALLPAPERS[name].thumb})` });
const toneOf = () => (theme.value === "dark" ? "用浅色材质" : "用深色材质");
</script>

<template>
  <figure class="preview">
    <div class="preview-bar">
      <SegmentedControl
        aria-label="显示"
        :items="[
          { value: 'preview', label: '预览' },
          { value: 'code', label: '代码' },
        ]"
        :value="tab"
        @update:value="tab = $event as 'preview' | 'code'"
      />

      <div class="preview-tools">
        <!-- A whole window brings its own colours with it, from the page's theme. -->
        <button
          v-if="!props.bleed"
          class="preview-theme"
          type="button"
          :aria-label="toneOf()"
          :title="toneOf()"
          :aria-pressed="theme === 'light'"
          @click="theme = theme === 'dark' ? 'light' : 'dark'"
        >
          <span v-html="theme === 'light' ? sun : moon" />
        </button>
        <div v-if="tab === 'preview' && !props.bleed && scenes.length > 1" class="swatches" role="group" aria-label="背景">
          <button
            v-for="name in scenes"
            :key="name"
            type="button"
            :aria-pressed="scene === name"
            :aria-label="nameOf(name)"
            :title="nameOf(name)"
            :style="thumbOf(name)"
            @click="scene = name"
          />
        </div>
      </div>
    </div>

    <div v-if="tab === 'preview' && props.bleed" class="preview-stage preview-window" :style="{ height: `${props.height}px` }">
      <slot />
    </div>
    <div v-else-if="tab === 'preview'" class="preview-stage" :style="{ height: `${props.height}px` }" :data-theme="theme">
      <div v-if="scene === 'plain'" class="backdrop backdrop-plain" />
      <img v-else class="backdrop" data-glisse-backdrop="" :src="WALLPAPERS[scene].src" alt="" />
      <div class="preview-content"><slot /></div>
    </div>
    <CodeBlock v-else :code="props.code" />
  </figure>
</template>
