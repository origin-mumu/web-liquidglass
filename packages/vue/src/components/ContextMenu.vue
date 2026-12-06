<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";

import { cx } from "../internal/cx";
import { quiet, unseen } from "../internal/lens";
import MenuRows from "../internal/MenuRows.vue";
import MenuSurface from "../internal/MenuSurface.vue";
import { listen, plateOf, type MenuEntry } from "../internal/menu-rows";
import { kindOf, rehearsing } from "../internal/refraction";
import { createSpring, type Spring } from "../internal/spring";

export interface ContextMenuProps {
  items: MenuEntry[];
  /** Names the menu for assistive technology. */
  label: string;
  /** Leaves the area with the browser's own menu. */
  disabled?: boolean;
}

// Ahead of its first opening the card is there for a few frames, too faint to
// see and out of reach, as a menu's is (see menu.tsx).
type Phase = "closed" | "ahead" | "open" | "leaving";

const STEPS = 12;
/** How near the window's edge the card comes, in px. */
const EDGE = 8;
/** How long a finger rests before the menu opens under it, in ms, and how far it may stray, in px. */
const HOLD = 500;
const STRAY = 10;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * An area whose own menu opens where it's right-clicked, or pressed and held
 * by a finger: a card of glass as a menu's, grown out of the point.
 */
const props = withDefaults(defineProps<ContextMenuProps>(), { disabled: false });
const emit = defineEmits<{ openChange: [open: boolean]; contextmenu: [event: MouseEvent] }>();

const area = ref<HTMLDivElement | null>(null);
const card = ref<HTMLDivElement | null>(null);
const surface = ref<InstanceType<typeof MenuSurface> | null>(null);
const content = ref<HTMLDivElement | null>(null);
const plate = ref<HTMLSpanElement | null>(null);

const phase = ref<Phase>("closed");
// Counts its openings: each is a card of its own, grown from its own point.
const run = ref(0);
const mounted = computed(() => phase.value !== "closed");
const ahead = computed(() => phase.value === "ahead");
const open = computed(() => phase.value === "open");
const portal = computed(() => area.value?.closest("dialog") ?? document.body);
const theme = computed(() => area.value?.closest("[data-theme]")?.getAttribute("data-theme") ?? undefined);

const point = { x: 0, y: 0, keys: false };
let before: Element | null = null;
let held = -Infinity;
let pressed: Element | null = null;
let spring: Spring | null = null;
let frame = 0;

const surfaceEl = () => surface.value?.$el as HTMLSpanElement | undefined;

const openAt = (x: number, y: number, keys = false) => {
  point.x = x;
  point.y = y;
  point.keys = keys;
  // A pointer's press has taken the focus from what had it by the time the menu is asked for.
  const had = !keys && pressed?.isConnected ? pressed : document.activeElement;
  if (phase.value !== "open") before = had;
  pressed = null;
  run.value += 1;
  phase.value = "open";
};

// Told of its opening and closing, not of the card's coming and going.
let told = false;
watch(open, (now) => {
  if (told === now) return;
  told = now;
  emit("openChange", now);
});

// Drawn once while the page is idle, so that its first opening isn't held up (see menu.tsx).
let drawn: ((drew?: boolean) => void) | null = null;
watch(phase, (now) => {
  if (now === "ahead") return;
  drawn?.(true);
  drawn = null;
});

// A finger has no right button: it rests on the area instead. Where a
// browser asks for the menu itself after a hold, that's the same opening.
onMounted(() => {
  const node = area.value!;
  const stop = rehearsing(
    (done) => {
      if (quiet() || phase.value !== "closed" || unseen(node)) return done();
      drawn = done;
      phase.value = "ahead";
    },
    () => {
      if (phase.value === "ahead") phase.value = "closed";
    },
    () => `context-menu|${props.items.length}|${kindOf(node)}`,
    node,
  );
  onUnmounted(stop);

  if (props.disabled) return;
  let timer = 0;
  let from = { x: 0, y: 0 };
  const cancel = () => clearTimeout(timer);
  const down = (event: PointerEvent) => {
    cancel();
    pressed = document.activeElement;
    if (event.pointerType !== "touch" || !event.isPrimary || card.value?.contains(event.target as Node)) return;
    from = { x: event.clientX, y: event.clientY };
    timer = window.setTimeout(() => {
      held = performance.now();
      openAt(from.x, from.y);
    }, HOLD);
  };
  const move = (event: PointerEvent) => {
    if (Math.hypot(event.clientX - from.x, event.clientY - from.y) > STRAY) cancel();
  };
  // The finger lifting isn't a press of what it rested on.
  const click = (event: MouseEvent) => {
    if (performance.now() - held > 1500 || card.value?.contains(event.target as Node)) return;
    held = -Infinity;
    event.preventDefault();
    event.stopPropagation();
  };
  node.addEventListener("pointerdown", down);
  node.addEventListener("pointermove", move);
  node.addEventListener("pointerup", cancel);
  node.addEventListener("pointercancel", cancel);
  node.addEventListener("click", click, true);
  onUnmounted(() => {
    cancel();
    node.removeEventListener("pointerdown", down);
    node.removeEventListener("pointermove", move);
    node.removeEventListener("pointerup", cancel);
    node.removeEventListener("pointercancel", cancel);
    node.removeEventListener("click", click, true);
  });
});

const asked = (event: MouseEvent) => {
  emit("contextmenu", event);
  if (props.disabled || event.defaultPrevented) return;
  event.preventDefault();
  // Its own card has no menu of its own, nor the browser's.
  if (card.value?.contains(event.target as Node)) return;
  // Already open under the finger that held it.
  if (performance.now() - held < 1000) return;
  // From the keyboard (the Menu key, Shift F10) there's no pointer to open at: it opens on what has
  // the focus, with its first action lit. A Control click is a pointer's, though not its right button.
  const pointer = (event as Partial<PointerEvent>).pointerType;
  const keys = event.button !== 2 && !event.ctrlKey && pointer !== "mouse" && pointer !== "touch" && pointer !== "pen";
  if (keys) {
    const focused = document.activeElement;
    const box = (focused && area.value!.contains(focused) ? focused : area.value!).getBoundingClientRect();
    openAt(box.left + Math.min(box.width / 2, 24), box.top + Math.min(box.height / 2, 24), true);
  } else {
    openAt(event.clientX, event.clientY);
  }
};

watch(
  [mounted, ahead, run],
  ([shown, drawnAhead], _was, onCleanup) => {
    if (!shown) return;
    const panel = card.value!;
    const glass = surfaceEl()!;
    const inside = content.value!;
    const highlight = plateOf(panel, plate.value!);
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const radius = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0;
    // The glass starts as a drop under the pointer, no smaller than its corners.
    const seed = Math.min(2 * radius, width, height);

    // As a menu's glass leaves its trigger, this grows out of the point it
    // was asked for at, while what it lists comes up to size and into focus,
    // clipped to the glass. It keeps the menu's time (see menu.tsx).
    let leaving = false;
    // How far open it was when it was last told to go.
    let was = 1;
    let shownAt = 0;
    const shape = createSpring(0, 600, 46, (value) => {
      // It goes as a Mac's menu does: as large as it had come to be, fading
      // where it is, drawn a little towards the point it came from.
      // The last tenth of a spring's way is most of its time, and nothing to see: it's gone by then.
      const fade = leaving ? clamp((value / was - 0.1) / 0.9) : 1;
      const t = leaving ? was : (shownAt = clamp(value));
      const settled = t === 1;
      const grown = t ** 1.45;
      const w = seed + (width - seed) * grown;
      const h = seed + (height - seed) * grown;
      const scale = Math.min(1, 0.85 + 0.195 * grown);
      panel.style.transform = fade === 1 ? "" : `scale(${0.96 + 0.04 * fade})`;
      glass.style.width = settled ? "" : `${w}px`;
      glass.style.height = settled ? "" : `${h}px`;
      glass.style.opacity = String(clamp(t / 0.08) * fade);
      inside.style.opacity = String(clamp((t - 0.3) / 0.4) * fade);
      inside.style.transform = settled ? "" : `scale(${scale})`;
      inside.style.filter = settled || t < 0.3 ? "" : `blur(${6 * (1 - grown)}px)`;
      // What it lists stays inside the glass: clipped to it, mapped back through its own scale.
      const across = Math.max(0, width - w / scale);
      const down = Math.max(0, height - h / scale);
      const [top, bottom] = panel.dataset.y === "end" ? [down, 0] : [0, down];
      const [left, right] = panel.dataset.x === "end" ? [across, 0] : [0, across];
      inside.style.clipPath = settled ? "" : `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius / scale}px)`;
      if (leaving && !fade && phase.value === "leaving") phase.value = "closed";
    });
    shape.paint();

    if (drawnAhead) {
      // A step further open each frame, however long the frame takes, so every stage is drawn; then gone.
      panel.inert = true;
      // In the area's corner, over what will be behind it when it's asked for: glass that draws a picture makes ready to.
      const box = area.value!.getBoundingClientRect();
      panel.style.left = `${Math.max(0, Math.min(box.left, innerWidth - width))}px`;
      panel.style.top = `${Math.max(0, Math.min(box.top, innerHeight - height))}px`;
      let step = 0;
      frame = requestAnimationFrame(function next() {
        if (step === STEPS) {
          if (phase.value === "ahead") phase.value = "closed";
          return;
        }
        shape.set(++step / STEPS, true);
        frame = requestAnimationFrame(next);
      });
      onCleanup(() => {
        cancelAnimationFrame(frame);
        shape.stop();
      });
      return;
    }

    // Over everything, a dialog's card as well, which would cut it off.
    if (typeof panel.showPopover === "function") {
      panel.setAttribute("popover", "manual");
      try {
        panel.showPopover();
      } catch {
        // Left where it is: without this, it would be hidden as a popover that isn't shown.
        panel.removeAttribute("popover");
      }
    }
    // Its corner on the point, opening away from whichever edges of the window it wouldn't fit before.
    const { x, y, keys } = point;
    const back = x + width > innerWidth - EDGE && x - width >= EDGE;
    const up = y + height > innerHeight - EDGE && y - height >= EDGE;
    panel.dataset.x = back ? "end" : "start";
    panel.dataset.y = up ? "end" : "start";
    panel.style.transformOrigin = `${back ? "100%" : "0"} ${up ? "100%" : "0"}`;
    panel.style.left = `${Math.max(EDGE, Math.min(back ? x - width : x, innerWidth - EDGE - width))}px`;
    panel.style.top = `${Math.max(EDGE, Math.min(up ? y - height : y, innerHeight - EDGE - height))}px`;

    const motion: Spring = {
      ...shape,
      set(target, instant) {
        if (target === 0 && !leaving) was = Math.max(shownAt, 0.05);
        leaving = target === 0;
        // Gone in a fifth of a second, without a bounce.
        if (leaving) shape.tune(900, 60);
        else shape.tune(600, 46);
        shape.set(target, instant);
      },
    };
    spring = motion;
    motion.set(1);
    // The keys are the card's from the start; a row is lit only where the keys asked for it.
    ((keys && panel.querySelector<HTMLElement>(".lg-menu-item:not(:disabled)")) || panel).focus({ preventScroll: true });
    const opened = performance.now();

    const close = (restoreFocus = true) => {
      if (phase.value === "open") phase.value = "leaving";
      if (restoreFocus && before instanceof HTMLElement) before.focus({ preventScroll: true });
    };
    const choose = (index: number) => {
      const item = props.items[index];
      if (!item || item === "separator") return;
      close();
      item.onSelect?.();
    };
    // Tab too returns the focus to what had it, and moves on from there.
    const unlisten = listen(panel, highlight, { choose, close: () => close() });

    // The right button held since it opened, drawn to a row and let go there, chooses it.
    const released = (event: PointerEvent) => {
      if (event.button !== 2 || performance.now() - opened < 350) return;
      const row = (event.target as Element).closest<HTMLButtonElement>(".lg-menu-item");
      if (row && !row.disabled) choose(Number(row.dataset.index));
    };
    const outside = (event: Event) => {
      // The window scrolling has no element to be within it.
      if (!(event.target instanceof Node && panel.contains(event.target))) close(false);
    };
    const away = () => close(false);
    panel.addEventListener("pointerup", released);
    document.addEventListener("pointerdown", outside, true);
    addEventListener("scroll", outside, true);
    addEventListener("resize", away);
    addEventListener("blur", away);
    onCleanup(() => {
      shape.stop();
      unlisten();
      spring = null;
      panel.removeEventListener("pointerup", released);
      document.removeEventListener("pointerdown", outside, true);
      removeEventListener("scroll", outside, true);
      removeEventListener("resize", away);
      removeEventListener("blur", away);
    });
  },
  { flush: "post" },
);

watch(phase, (now) => {
  if (now === "leaving") spring?.set(0);
});

onUnmounted(() => {
  cancelAnimationFrame(frame);
  spring?.stop();
  spring = null;
});
</script>

<template>
  <div ref="area" :class="cx('lg-context-menu')" @contextmenu="asked">
    <slot />
    <Teleport v-if="mounted" :to="portal">
      <div
        :key="run"
        ref="card"
        role="menu"
        tabindex="-1"
        :aria-label="props.label"
        :aria-hidden="ahead || undefined"
        class="lg-menu-card lg-context-menu-card"
        :data-phase="phase"
        data-lg-extent=""
        :style="ahead ? undefined : { left: `${point.x}px`, top: `${point.y}px` }"
        :data-theme="theme"
      >
        <MenuSurface ref="surface" />
        <div ref="content" role="none" class="lg-menu-content">
          <span ref="plate" class="lg-menu-plate" aria-hidden />
          <MenuRows :items="props.items" />
        </div>
      </div>
    </Teleport>
  </div>
</template>
