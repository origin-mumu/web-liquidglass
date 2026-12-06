<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";

import { boxUnits } from "./lens";
import { REACH, soften } from "./scroll";
import { container } from "./svg";

/**
 * Softens what a scroll view holds as it passes under what lies over its
 * top, and keeps its scroller clear of that: blurred and faded more the
 * nearer the top it is, and by nothing at the foot of what lies over it,
 * with no line where it ends, as macOS and iOS draw it. Under a `bar` that's
 * down the bar's depth, and with a `foot` the same is done under what lies
 * over its bottom. Rendered after the view, inside the `.lg-scroll` around
 * it.
 */
const props = withDefaults(defineProps<{ view: HTMLElement | null; bar?: boolean; foot?: boolean }>(), {
  bar: false,
  foot: false,
});

const edge = ref<HTMLDivElement | null>(null);
const below = ref<HTMLDivElement | null>(null);
const scroller = ref<HTMLDivElement | null>(null);
const length = ref<HTMLElement | null>(null);

let made = 0;

onMounted(() => {
  const element = props.view;
  const around = element?.parentElement;
  const top = edge.value;
  const foot = below.value;
  const scroll = scroller.value;
  const fill = length.value;
  if (!element || !around || !top || !scroll || !fill) return;
  // WebKit blurs a backdrop all the way down to the page, which covers the
  // text, and draws a filter on HTML too slowly to scroll under.
  const within = boxUnits() ? undefined : soften(`lg-scroll-${++made}`, props.foot);
  if (within) container().append(within.filter);
  let state = "";
  let under = "";
  let over = "";
  // How far it scrolls, measured with the rest.
  let most = 0;

  // The scroller is a scroll view of its own, as long for its height as the
  // view is for its own: the browser draws it, and each follows the other.
  // How far the view goes for each px the scroller does, measured when either is sized: nothing is laid out during a scroll.
  let by = 1;
  const follow = () => {
    const to = element.scrollTop / by;
    if (Math.abs(scroll.scrollTop - to) >= 1) scroll.scrollTop = to;
  };
  const lead = () => {
    const to = scroll.scrollTop * by;
    if (Math.abs(element.scrollTop - to) > by + 0.5) element.scrollTop = to;
  };

  const scrolled = () => {
    const at = element.scrollTop;
    const next = within ? String(at >= 1) : String(Math.round(Math.min(1, Math.max(0, at / REACH)) * 100) / 100);
    if (next !== under) {
      under = next;
      if (!within) around.style.setProperty("--lg-edge-top", next);
      if (at >= 1 || (!within && at > 0)) around.dataset.under = "";
      else delete around.dataset.under;
    }
    if (foot && !within) {
      const left = most - at;
      const rest = String(Math.round(Math.min(1, Math.max(0, left / REACH)) * 100) / 100);
      if (rest !== over) {
        over = rest;
        around.style.setProperty("--lg-edge-bottom", rest);
        if (left > 0) around.dataset.over = "";
        else delete around.dataset.over;
      }
    }
    follow();
  };

  const read = () => {
    const scrolls = element.scrollHeight > element.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(element).overflowY);
    const band = scrolls ? parseFloat(getComputedStyle(top).height) || 0 : 0;
    const beneath = scrolls && foot ? parseFloat(getComputedStyle(foot).height) || 0 : 0;
    const width = around.clientWidth;
    const next = scrolls ? `${band} ${beneath} ${width} ${element.scrollHeight} ${element.clientHeight}` : "";
    if (next === state) return;
    state = next;
    if (scrolls) {
      // Each is set only when it changes: set again at every width of a view
      // being resized, they'd have the page laid out twice a frame.
      const softened = within ? "filter" : "backdrop";
      if (around.dataset.soften !== softened) around.dataset.soften = softened;
      // A scroller that takes room (not one drawn over what scrolls) takes it from the view.
      const gutter = `${scroll.offsetWidth - scroll.clientWidth}px`;
      if (around.style.getPropertyValue("--lg-scroll-gutter") !== gutter) around.style.setProperty("--lg-scroll-gutter", gutter);
      const tall = `${(scroll.clientHeight * element.scrollHeight) / element.clientHeight}px`;
      if (fill.style.height !== tall) fill.style.height = tall;
      by = (element.scrollHeight - element.clientHeight) / (scroll.scrollHeight - scroll.clientHeight || 1) || 1;
      most = element.scrollHeight - element.clientHeight;
      over = "";
      scrolled();
    } else {
      delete around.dataset.soften;
    }
    if (!within) return;
    // On for as long as there's anything to scroll, so nothing is laid out again during a scroll.
    if (band > 0) {
      within.fit(band, width, beneath, around.clientHeight);
      around.style.filter = `url(#${within.filter.id})`;
    } else {
      around.style.removeProperty("filter");
    }
  };

  read();
  scrolled();
  element.addEventListener("scroll", scrolled, { passive: true });
  scroll.addEventListener("scroll", lead, { passive: true });
  const sized = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(read);
  const watch = () => {
    if (!sized) return;
    sized.disconnect();
    sized.observe(element);
    for (const child of element.children) sized.observe(child);
  };
  watch();
  const changed = sized && typeof MutationObserver !== "undefined" ? new MutationObserver(watch) : undefined;
  changed?.observe(element, { childList: true });
  // A sheet lets what it holds scroll only at its tallest, which it marks on its panel.
  const freed = typeof MutationObserver !== "undefined" ? new MutationObserver(read) : undefined;
  if (around.parentElement) freed?.observe(around.parentElement, { attributes: true, attributeFilter: ["data-top"] });

  onUnmounted(() => {
    element.removeEventListener("scroll", scrolled);
    scroll.removeEventListener("scroll", lead);
    sized?.disconnect();
    changed?.disconnect();
    freed?.disconnect();
    within?.filter.remove();
    around.style.removeProperty("--lg-edge-top");
    around.style.removeProperty("--lg-edge-bottom");
    around.style.removeProperty("--lg-scroll-gutter");
    around.style.removeProperty("filter");
    delete around.dataset.soften;
    delete around.dataset.under;
    delete around.dataset.over;
  });
});
</script>

<template>
  <div ref="edge" class="lg-scroll-edge" :data-bar="bar ? '' : undefined" aria-hidden="true">
    <i /><i /><i /><i />
  </div>
  <div v-if="foot" ref="below" class="lg-scroll-edge" data-foot="" aria-hidden="true">
    <i /><i /><i /><i />
  </div>
  <div ref="scroller" class="lg-scroller" aria-hidden="true" tabindex="-1">
    <i ref="length" />
  </div>
</template>
