<script setup lang="ts">
import { computed, inject, onMounted, provide, reactive, ref, watch, watchEffect } from "vue";

import { useRefraction } from "../composables";
import { cx } from "../internal/cx";
import { SIDEBAR, WITHIN, type SidebarCollapsible, type SidebarWithin } from "../internal/sidebar-context";

/**
 * A column of glass down the side of a window that lists where to go, as a
 * macOS or iPadOS sidebar does. It's put together from its parts: a header, a
 * scrolling `SidebarContent` of groups of rows, and a footer.
 */
const props = withDefaults(
  defineProps<{
    /** The edge of the content it's on. Put it after the content for `"end"`. */
    side?: "start" | "end";
    /** How it collapses: off the edge, as on macOS, down to a rail of its icons, or not at all. */
    collapsible?: SidebarCollapsible;
    /** The open row's `value`, when controlled. */
    value?: string | null;
    /** The row open to start with, when uncontrolled. */
    defaultValue?: string | null;
  }>(),
  { side: "start", collapsible: "offcanvas", defaultValue: null },
);
const emit = defineEmits<{ "update:value": [value: string]; valueChange: [value: string] }>();

const ROW = "[data-lg-sidebar-row]";

const nav = ref<HTMLElement | null>(null);
const bar = ref<HTMLElement | null>(null);
useRefraction(nav);

const shared = inject(SIDEBAR, null);
// With nothing to open and close it, it stays as it is.
const collapsible = computed<SidebarCollapsible>(() => (shared ? props.collapsible : "none"));
const isMobile = computed(() => !!shared?.isMobile && collapsible.value !== "none");
const open = computed(() => (isMobile.value ? shared!.openMobile : collapsible.value === "none" || shared!.open));
const icons = computed(() => !open.value && collapsible.value === "icon" && !isMobile.value);

const triggers = ref(0);
const claim = () => {
  triggers.value += 1;
  return () => {
    triggers.value -= 1;
  };
};

const own = ref(props.defaultValue);
const value = computed(() => (props.value === undefined ? own.value : props.value));
const select = (next: string) => {
  if (props.value === undefined) own.value = next;
  if (next !== value.value) {
    emit("update:value", next);
    emit("valueChange", next);
  }
  // Over the content, it's in the way of what was just opened.
  if (isMobile.value) shared!.setOpenMobile(false);
};

const within = reactive<SidebarWithin>({
  collapsible: "none",
  icons: false,
  value: null,
  select,
  bar: undefined,
  claim,
});
watchEffect(() => {
  within.collapsible = collapsible.value;
  within.icons = icons.value;
  within.value = value.value;
  within.bar = shared && collapsible.value !== "none" ? bar.value : undefined;
});
provide(WITHIN, within);

// Over the content it takes the keyboard while it's there, and Escape
// closes it; what was focused before it has the keyboard back.
watch(
  [isMobile, open],
  ([mobile, shown], _was, onCleanup) => {
    if (!mobile || !shown || !shared) return;
    const before = document.activeElement as HTMLElement | null;
    const panel = nav.value!;
    if (!panel.contains(before)) (panel.querySelector<HTMLElement>(`${ROW}[aria-current]`) ?? panel).focus({ preventScroll: true });
    const pressed = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) shared.setOpenMobile(false);
    };
    document.addEventListener("keydown", pressed);
    onCleanup(() => {
      document.removeEventListener("keydown", pressed);
      if (panel.contains(document.activeElement)) before?.focus?.({ preventScroll: true });
    });
  },
  { flush: "post" },
);

// Gone off the edge, it can't keep the keyboard: its trigger takes it.
watch(
  [open, collapsible],
  () => {
    const panel = nav.value!;
    if (open.value || collapsible.value !== "offcanvas" || !panel.contains(document.activeElement)) return;
    const trigger = [...document.querySelectorAll<HTMLElement>("[aria-controls]")].find((button) => button.getAttribute("aria-controls") === panel.id);
    if (trigger) trigger.focus({ preventScroll: true });
    else (document.activeElement as HTMLElement).blur();
  },
  { flush: "post" },
);

// The arrows move between its rows, as in a macOS sidebar; left and right
// close and open a row that holds others (see SidebarMenuButton), and left
// from one of those goes back to it.
const step = (event: KeyboardEvent) => {
  if (event.defaultPrevented) return;
  const at = (event.target as HTMLElement).closest<HTMLElement>(ROW);
  if (!at) return;
  const by = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
  const edge = event.key === "Home" ? 0 : event.key === "End" ? -1 : null;
  const back = event.key === (getComputedStyle(at).direction === "rtl" ? "ArrowRight" : "ArrowLeft");
  let to: HTMLElement | null | undefined;
  if (by || edge !== null) {
    const rows = [...nav.value!.querySelectorAll<HTMLElement>(ROW)].filter((row) => !row.closest("[data-lg-collapsed]"));
    to = edge === null ? rows[rows.indexOf(at) + by] : rows.at(edge);
  } else if (back) {
    to = at.closest(".lg-sidebar-menu-sub")?.closest(".lg-sidebar-menu-item")?.querySelector<HTMLElement>(ROW);
  }
  if (!to) return;
  event.preventDefault();
  to.focus();
};

onMounted(() => {
  // The trigger written inside it goes over the panel, which is there from the start.
  if (bar.value) within.bar = shared && collapsible.value !== "none" ? bar.value : undefined;
});
</script>

<template>
  <div
    class="lg-sidebar"
    :data-state="open ? 'expanded' : 'collapsed'"
    :data-collapsible="collapsible"
    :data-side="props.side"
    :data-mobile="isMobile ? '' : undefined"
    :data-trigger="triggers > 0 ? '' : undefined"
  >
    <div v-if="isMobile" class="lg-sidebar-scrim" aria-hidden @click="shared!.setOpenMobile(false)" />
    <div ref="bar" class="lg-sidebar-bar" />
    <nav
      ref="nav"
      :id="shared?.id"
      :tabindex="isMobile ? -1 : undefined"
      :class="cx('lg-glass', 'lg-sidebar-panel')"
      @keydown="step"
    >
      <slot />
    </nav>
  </div>
</template>
