<script setup lang="ts">
import { onMounted, onUnmounted, provide, reactive, ref, useId, watchEffect } from "vue";

import { useControllable } from "../composables";
import { cx } from "../internal/cx";
import { SIDEBAR, type SidebarShared } from "../internal/sidebar-context";

/**
 * Holds a sidebar and the content beside it, and whether the sidebar is open:
 * what `SidebarTrigger` and `useSidebar` reach.
 */
const props = withDefaults(
  defineProps<{
    /** Whether the sidebar starts open, when uncontrolled. */
    defaultOpen?: boolean;
    /** Whether the sidebar is open, when controlled. */
    open?: boolean;
    /** The key that, held with ⌘ or Ctrl, shows and hides it. `false` for none. */
    shortcut?: string | false;
    /** Narrower than this many px, the sidebar lies over the content rather than beside it. */
    breakpoint?: number;
  }>(),
  { defaultOpen: true, shortcut: "b", breakpoint: 768, open: undefined },
);
const emit = defineEmits<{ "update:open": [open: boolean]; openChange: [open: boolean] }>();

const wrapper = ref<HTMLDivElement | null>(null);
const id = useId();
const [open, setOpen] = useControllable<boolean>(
  () => props.open,
  props.defaultOpen,
  (next) => {
    emit("update:open", next);
    emit("openChange", next);
  },
);
const openMobile = ref(false);
const isMobile = ref(false);

const shared = reactive<SidebarShared>({
  id,
  state: "expanded",
  open: open.value,
  setOpen,
  openMobile: false,
  setOpenMobile: (next: boolean) => {
    openMobile.value = next;
  },
  isMobile: false,
  toggleSidebar: () => {},
});

watchEffect(() => {
  shared.open = open.value;
  shared.state = open.value ? "expanded" : "collapsed";
  shared.openMobile = openMobile.value;
  shared.isMobile = isMobile.value;
});

const toggleSidebar = () => {
  if (isMobile.value) openMobile.value = !openMobile.value;
  else setOpen(!open.value);
};
shared.toggleSidebar = toggleSidebar;

let observer: ResizeObserver | null = null;
let settled = 0;

onMounted(() => {
  // By its own width, not the window's: it may be a pane of a larger page.
  const node = wrapper.value!;
  const narrow = () => node.offsetWidth > 0 && node.offsetWidth < props.breakpoint;
  let was = narrow();
  isMobile.value = was;
  if (typeof ResizeObserver === "undefined") return;
  // A window being resized isn't a sidebar being closed: where the width
  // crosses the breakpoint the layout changes in that same frame, and
  // without the slide that a press plays.
  observer = new ResizeObserver(() => {
    const now = narrow();
    if (now === was) return;
    was = now;
    node.setAttribute("data-resizing", "");
    isMobile.value = now;
    cancelAnimationFrame(settled);
    settled = requestAnimationFrame(() => {
      settled = requestAnimationFrame(() => node.removeAttribute("data-resizing"));
    });
  });
  observer.observe(node);

  const pressed = (event: KeyboardEvent) => {
    if (!props.shortcut) return;
    if (event.key.toLowerCase() !== props.shortcut.toLowerCase() || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
    event.preventDefault();
    toggleSidebar();
  };
  window.addEventListener("keydown", pressed);
  onUnmounted(() => window.removeEventListener("keydown", pressed));
});

onUnmounted(() => {
  observer?.disconnect();
  observer = null;
  cancelAnimationFrame(settled);
  wrapper.value?.removeAttribute("data-resizing");
});

provide(SIDEBAR, shared);
</script>

<template>
  <div ref="wrapper" :class="cx('lg-sidebar-wrapper')" :data-state="shared.state">
    <slot />
  </div>
</template>
