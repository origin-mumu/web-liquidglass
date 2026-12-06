<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch, type Component } from "vue";

import { useControllable, useRefraction } from "../composables";
import { cx } from "./cx";
import { LENS, SEGMENT_LENS, attach, type Controller, type SegmentItem } from "./segments";

/**
 * A row of choices with one selected, under a selection that lifts into a
 * lens while held: a tab bar's, over glass, or a segmented control's, a thumb
 * on a track. Only TabBar and SegmentedControl use it.
 */
const props = withDefaults(
  defineProps<{
    kind: "tab-bar" | "segmented";
    items: SegmentItem[];
    value?: string | null;
    defaultValue?: string | null;
    /** The component used for tabs with an `href`, such as a router's link. */
    link?: Component | string;
  }>(),
  { defaultValue: null, link: "a" },
);

const emit = defineEmits<{ "update:value": [value: string]; valueChange: [value: string] }>();

const bar = ref<HTMLDivElement | null>(null);
const glass = ref<HTMLSpanElement | null>(null);
const thumb = ref<HTMLSpanElement | null>(null);
const labels = ref<HTMLSpanElement | null>(null);
const lensed = ref<HTMLSpanElement | null>(null);
const lens = ref<HTMLSpanElement | null>(null);
const tint = ref<HTMLSpanElement | null>(null);
const row = ref<HTMLSpanElement | null>(null);

const segmented = computed(() => props.kind === "segmented");
const [value, setValue] = useControllable<string | null, string>(
  () => props.value ?? undefined,
  props.defaultValue,
  (next) => {
    emit("update:value", next);
    emit("valueChange", next);
  },
);
const selected = computed(() => props.items.findIndex((item) => item.value === value.value));
const navigation = computed(() => !segmented.value && props.items.every((item) => item.href !== undefined));
const icons = computed(() => !segmented.value && props.items.some((item) => item.icon !== undefined));

useRefraction(glass);
// Where the browser can, the lens bends what's behind it, the bar's glass
// and the page, as thick glass does at its rim: a tab bar's with its own
// lens (see attach), a segmented control's as before. The labels sit above
// it and it bends them on its own (see lens.ts), so they bend once.
useRefraction(lens, true, segmented.value);

// What the controller reads: kept in step with the props as they change.
const latest = { items: props.items, selected: selected.value, setValue };
watch(
  () => [props.items, selected.value] as const,
  ([items, at]) => {
    latest.items = items;
    latest.selected = at;
  },
);

let controller: Controller | null = null;
const signature = computed(() => props.items.map((item) => item.value).join("\n"));

const fit = () => {
  if (!bar.value || !glass.value || !labels.value || !lensed.value || !lens.value || !tint.value || !row.value) return;
  const instance = attach(
    {
      bar: bar.value,
      glass: glass.value,
      thumb: thumb.value,
      labels: labels.value,
      lensed: lensed.value,
      lens: lens.value,
      tint: tint.value,
      row: row.value,
    },
    segmented.value ? SEGMENT_LENS : LENS,
    !segmented.value,
    (index) => {
      const item = latest.items[index];
      if (item) latest.setValue(item.value);
    },
  );
  instance.setActive(latest.selected);
  controller = instance;
};

onMounted(fit);
onUnmounted(() => {
  controller?.destroy();
  controller = null;
});

// A new set of choices, or the other kind of bar: the engine starts over.
watch([signature, segmented], () => {
  controller?.destroy();
  controller = null;
  fit();
});

// The selection moves under the bar's own layout, so the lens is put on it
// before the page is drawn.
watch(selected, (at) => controller?.setActive(at), { flush: "post" });

const style = computed(() => ({
  "--lg-index": Math.max(selected.value, 0),
  "--lg-tabs": props.items.length,
}));

const asString = (icon: unknown): icon is string => typeof icon === "string";
</script>

<template>
  <div
    ref="bar"
    :role="segmented ? 'radiogroup' : navigation ? 'navigation' : 'tablist'"
    :data-icons="icons ? '' : undefined"
    :class="cx(segmented ? 'lg-segmented' : 'lg-tab-bar')"
    :style="style"
  >
    <span ref="glass" class="lg-glass lg-tab-bar-glass" aria-hidden />
    <span v-if="segmented" ref="thumb" class="lg-segmented-thumb" aria-hidden />
    <span ref="labels" class="lg-tab-labels" role="none">
      <template v-for="(item, index) in items" :key="item.value">
        <component
          :is="link"
          v-if="item.href !== undefined"
          :href="item.href"
          class="lg-tab"
          :data-selected="index === selected ? '' : undefined"
          :aria-current="index === selected ? 'page' : undefined"
          :draggable="false"
        >
          <span class="lg-tab-face">
            <template v-if="item.icon === undefined">
              <span class="lg-tab-text">{{ item.label }}</span>
            </template>
            <template v-else>
              <span class="lg-tab-icon" aria-hidden>
                <span v-if="asString(item.icon)" v-html="item.icon" />
                <component :is="item.icon" v-else />
              </span>
              <span class="lg-tab-label">{{ item.label }}</span>
            </template>
          </span>
        </component>
        <button
          v-else
          type="button"
          :role="segmented ? 'radio' : 'tab'"
          class="lg-tab"
          :data-selected="index === selected ? '' : undefined"
          :aria-selected="segmented ? undefined : index === selected"
          :aria-checked="segmented ? index === selected : undefined"
          :tabindex="index === selected || (selected < 0 && index === 0) ? 0 : -1"
        >
          <span class="lg-tab-face">
            <template v-if="item.icon === undefined">
              <span class="lg-tab-text">{{ item.label }}</span>
            </template>
            <template v-else>
              <span class="lg-tab-icon" aria-hidden>
                <span v-if="asString(item.icon)" v-html="item.icon" />
                <component :is="item.icon" v-else />
              </span>
              <span class="lg-tab-label">{{ item.label }}</span>
            </template>
          </span>
        </button>
      </template>
    </span>
    <span ref="lensed" class="lg-tab-labels lg-tab-lensed" aria-hidden>
      <span v-for="(item, index) in items" :key="item.value" class="lg-tab-copy" :data-selected="index === selected ? '' : undefined">
        <template v-if="item.icon === undefined">
          <span class="lg-tab-text">{{ item.label }}</span>
        </template>
        <template v-else>
          <span class="lg-tab-icon" aria-hidden>
            <span v-if="asString(item.icon)" v-html="item.icon" />
            <component :is="item.icon" v-else />
          </span>
          <span class="lg-tab-label">{{ item.label }}</span>
        </template>
      </span>
    </span>
    <span ref="tint" class="lg-tab-tint" aria-hidden>
      <span ref="row" class="lg-tab-row">
        <span v-for="item in items" :key="item.value" class="lg-tab-copy">
          <template v-if="item.icon === undefined">
            <span class="lg-tab-text">{{ item.label }}</span>
          </template>
          <template v-else>
            <span class="lg-tab-icon" aria-hidden>
              <span v-if="asString(item.icon)" v-html="item.icon" />
              <component :is="item.icon" v-else />
            </span>
            <span class="lg-tab-label">{{ item.label }}</span>
          </template>
        </span>
      </span>
    </span>
    <span ref="lens" class="lg-glass lg-tab-lens" aria-hidden>
      <span class="lg-tab-rim" />
    </span>
  </div>
</template>
