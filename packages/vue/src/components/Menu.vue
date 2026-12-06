<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";

import { cx } from "../internal/cx";
import { quiet, unseen } from "../internal/lens";
import MenuRows from "../internal/MenuRows.vue";
import MenuSurface from "../internal/MenuSurface.vue";
import { listen, plateOf, type MenuEntry } from "../internal/menu-rows";
import { kindOf, paintRim, rehearsing } from "../internal/refraction";
import { createSpring, type Spring } from "../internal/spring";
import Button from "./Button.vue";

export interface MenuProps {
  items: MenuEntry[];
  /** Names the trigger and the menu for assistive technology. */
  label: string;
  /** The trigger's icon. Defaults to an ellipsis. */
  icon?: unknown;
  /** The trigger edge the menu lines up with as it opens across it: its end is the right edge, and the left where text runs right to left. */
  align?: "start" | "end";
}

const props = withDefaults(defineProps<MenuProps>(), { align: "end" });

// Ahead of its first opening the card is there for a few frames, too faint to
// see and out of reach: see the effect that sets it.
type Phase = "closed" | "ahead" | "open" | "leaving";

const STEPS = 20;
const LIT = 16;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

// Read off an iOS menu opening, frame by frame, against how far the card's
// spring has run, a twentieth at a time: how far the glass's top has fallen
// below the trigger's, of the furthest it falls; how far its outer edge has
// drawn in, likewise; and how many degrees it leans.
const FALL = [0, 0.02, 0.07, 0.13, 0.21, 0.3, 0.38, 0.47, 0.56, 0.65, 0.73, 0.82, 0.89, 0.95, 0.99, 1, 0.98, 0.92, 0.78, 0.5, 0];
const INSET = [0, 0.07, 0.24, 0.46, 0.69, 0.88, 1, 0.98, 0.89, 0.8, 0.72, 0.64, 0.57, 0.52, 0.42, 0.31, 0.21, 0.1, 0, 0, 0];
const TILT = [0, 0.4, 0.8, 4.5, 9.5, 11.1, 10.1, 8.4, 6.8, 4.9, 2.9, 1.9, 1.1, 0.2, 0, 0, 0, 0, 0, 0, 0];
const LEAN = Math.max(...TILT);
const curve = (points: number[], at: number) => {
  const index = Math.min(points.length - 2, Math.floor(at * (points.length - 1)));
  return points[index]! + (points[index + 1]! - points[index]!) * (at * (points.length - 1) - index);
};

const ellipsis = `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="8" r="1.4" /><circle cx="8" cy="8" r="1.4" /><circle cx="13" cy="8" r="1.4" /></svg>`;

const trigger = ref<InstanceType<typeof Button> | null>(null);
const card = ref<HTMLDivElement | null>(null);
const surface = ref<InstanceType<typeof MenuSurface> | null>(null);
const glyph = ref<HTMLSpanElement | null>(null);
const content = ref<HTMLDivElement | null>(null);
const plate = ref<HTMLSpanElement | null>(null);

const phase = ref<Phase>("closed");
const mounted = computed(() => phase.value !== "closed");
const ahead = computed(() => phase.value === "ahead");
const open = computed(() => phase.value === "open");
const icon = computed(() => props.icon ?? ellipsis);

let morph: Spring | null = null;
let frame = 0;

const triggerEl = () => trigger.value?.$el as HTMLButtonElement | undefined;
const surfaceEl = () => surface.value?.$el as HTMLSpanElement | undefined;

// A browser readies what the opening card is drawn with only as it's first
// drawn, which holds the first opening up by several frames. So while the
// page is idle the card opens once, a hundredth as opaque as it will be.
// And again once what it opens over has changed, as a lifted control does.
let drawn: ((drew?: boolean) => void) | null = null;
watch(phase, (now) => {
  if (now === "ahead") return;
  drawn?.(true);
  drawn = null;
});

onMounted(() => {
  const node = triggerEl();
  if (!node) return;
  const stop = rehearsing(
    (done) => {
      if (quiet() || phase.value !== "closed" || unseen(node)) return done();
      drawn = done;
      phase.value = "ahead";
    },
    () => {
      if (phase.value === "ahead") phase.value = "closed";
    },
    () => `menu|${props.items.length}|${kindOf(node)}`,
    node,
  );
  onUnmounted(stop);
});

watch(phase, (now) => {
  if (now === "open") morph?.set(1);
  if (now === "leaving") morph?.set(0);
});

watch(
  [mounted, ahead],
  ([shown, drawnAhead], _was, onCleanup) => {
    if (!shown) return;
    const node = triggerEl()!;
    const panel = card.value!;
    const glass = surfaceEl()!;
    const mark = glyph.value!;
    const inside = content.value!;
    const lit = plate.value!;

    // As on iOS, the glass leaves the trigger as a drop. The trigger draws
    // in, falls away leaning back towards where it was, and fills out below
    // as a capsule that squares up into the card last; its icon goes with it
    // for a moment, and the items are laid out inside, clipped to it and
    // coming into focus. Closing runs it back.
    const from = { width: node.offsetWidth, height: node.offsetHeight };
    const to = { width: panel.offsetWidth, height: panel.offsetHeight };
    const radius = parseFloat(getComputedStyle(panel).borderTopLeftRadius);
    // Held by the trigger's start or end as the text runs: its left edge or its right.
    const trailing = (panel.dataset.align !== "start") !== (getComputedStyle(panel).direction === "rtl");
    panel.dataset.held = trailing ? "end" : "start";
    // With no room to fall it rises instead: the same motion turned over, from the trigger's foot.
    const up = !drawnAhead && rises(node, to.height);
    panel.dataset.side = up ? "top" : "bottom";
    const side = (trailing ? 1 : -1) * (up ? -1 : 1);
    const drop = Math.min(1.85 * from.height, 0.3 * Math.max(0, to.height - from.height));
    inside.style.transformOrigin = "0 0";
    mark.style.width = `${from.width}px`;
    mark.style.height = `${from.height}px`;
    let leaving = false;
    const shape = createSpring(0, 600, 46, (value) => {
      const t = clamp(value);
      const settled = t === 1;
      // Drawn in to two thirds before it grows.
      const dip = t < 0.4 ? Math.sin((Math.PI * t) / 0.4) ** 2 : 0;
      const grown = clamp((t - 0.27) / 0.73) ** 1.45;
      const width = from.width * (1 - 0.32 * dip) + (to.width - from.width) * grown;
      const fall = drop * curve(FALL, t);
      // Taller than it's wide while it falls, as far as the card's foot allows.
      const tall = Math.min(width * (1 + 0.45 * clamp(t / 0.18) * clamp((0.9 - t) / 0.4)), to.height - fall);
      const height = Math.max(from.height * (1 - 0.2 * dip) + (to.height - from.height) * grown, tall);
      const left = trailing ? to.width - width - 0.41 * from.width * curve(INSET, t) : 0.41 * from.width * curve(INSET, t);
      const top = up ? to.height - fall - height : fall;
      const lean = side * curve(TILT, t);
      // A capsule, whose corners tighten to the card's only as it lands; and
      // while it leans, a drop: narrow at its head, towards the trigger.
      const round = Math.min(width, height) / 2;
      const corner = round + (radius - round) * clamp((t - 0.9) / 0.09) ** 2;
      const egg = curve(TILT, t) / LEAN;
      const head = corner + ((up ? 0.38 : 0.62) * height - corner) * egg;
      const foot = corner + ((up ? 0.62 : 0.38) * height - corner) * egg;
      const corners = (by: number) => `${corner / by}px / ${head / by}px ${head / by}px ${foot / by}px ${foot / by}px`;
      const x = left + width / 2;
      const y = top + height / 2;
      if (t !== 0) panel.dataset.morphing = "";
      glass.style.width = settled ? "" : `${width}px`;
      glass.style.height = settled ? "" : `${height}px`;
      glass.style.transform = settled ? "" : `translate(${left - (trailing ? to.width - width : 0)}px, ${top}px) rotate(${lean}deg)`;
      glass.style.borderRadius = settled ? "" : corners(1);
      // Its edge gives way to the card's rim as its corners come to the card's
      // (see styles.css). It gives way all at once, once the rim it gives way
      // to is painted: the one it holds on the way is the trigger's, or a slice
      // of a size it was passing through, and stretched over the card it's a
      // ring a little inside it.
      if (settled) paintRim(glass);
      glass.style.setProperty("--lg-landed", settled ? "1" : "0");
      glass.style.opacity = String(clamp(t / 0.08));
      node.style.opacity = t === 0 || drawnAhead ? "" : String(1 - clamp(t / 0.08));
      // The trigger's icon goes with the glass as it draws in, and is lost in it.
      mark.style.opacity = String(1 - clamp((t - 0.06) / 0.16));
      mark.style.transform = `translate(${x - (trailing ? to.width - from.width / 2 : from.width / 2)}px, ${y - from.height / 2}px) rotate(${lean}deg) scale(${width / from.width})`;
      mark.style.filter = t === 0 ? "" : `blur(${5 * clamp(t / 0.2)}px)`;
      // The items are larger than the glass they're in until it's most of the
      // card's width: laid out from its top, about its middle, and clipped to it.
      const scale = to.width ? Math.min(1, (1.3 * width) / to.width) : 1;
      const across = left + (width - to.width * scale) / 2;
      inside.style.opacity = String(leaving ? clamp((t - 0.55) / 0.45) : clamp((t - 0.3) / 0.4));
      // Laid out from the edge the trigger is at.
      const start = up ? top + height - to.height * scale : top;
      const hidden = Math.max(0, to.height - height / scale);
      inside.style.transform = settled
        ? ""
        : `translate(${x}px, ${y}px) rotate(${lean}deg) translate(${across - x}px, ${start - y}px) scale(${scale})`;
      inside.style.filter = settled || t < 0.3 ? "" : `blur(${6 * (1 - grown)}px)`;
      inside.style.clipPath = settled
        ? ""
        : `inset(${up ? hidden : 0}px ${to.width - (left + width - across) / scale}px ${up ? 0 : hidden}px ${(left - across) / scale}px round ${corners(scale)})`;
      if (settled || t === 0) delete panel.dataset.morphing;
      if (leaving && value <= 0 && phase.value === "leaving") phase.value = "closed";
    });
    const motion: Spring = {
      ...shape,
      set(target, instant) {
        leaving = target === 0;
        // Back up more slowly than it came down, and through its start, so it's gone at once.
        if (leaving) shape.tune(121, 15.4);
        else shape.tune(600, 46);
        shape.set(target, instant);
      },
    };
    shape.paint();

    const highlight = plateOf(panel, lit);

    if (drawnAhead) {
      // A step further open each frame, however long the frame takes, so
      // every stage is drawn; then gone.
      panel.inert = true;
      // Then its last stages again with a row lit, as the row under a mouse
      // that opened it is: a browser draws the blurred items another way
      // once the plate is behind them.
      const row = panel.querySelector<HTMLButtonElement>(".lg-menu-item:not(:disabled)");
      let step = 0;
      frame = requestAnimationFrame(function next() {
        if (step === STEPS + LIT) {
          if (phase.value === "ahead") phase.value = "closed";
          return;
        }
        if (++step === STEPS + 1) highlight(row);
        shape.set(step > STEPS ? 1 - (0.4 * (STEPS + LIT - step)) / LIT : step / STEPS, true);
        frame = requestAnimationFrame(next);
      });
      onCleanup(() => {
        cancelAnimationFrame(frame);
        shape.stop();
        panel.inert = false;
      });
      return;
    }
    morph = motion;
    motion.set(1);
    panel.querySelector<HTMLButtonElement>(".lg-menu-item:not(:disabled)")?.focus({ preventScroll: true });

    const close = (restoreFocus = true) => {
      phase.value = "leaving";
      if (restoreFocus) node.focus({ preventScroll: true });
    };
    const unlisten = listen(panel, highlight, {
      choose(index) {
        const item = props.items[index];
        if (!item || item === "separator") return;
        close();
        item.onSelect?.();
      },
      close,
    });

    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!panel.contains(target) && !node.contains(target)) close(false);
    };
    document.addEventListener("pointerdown", outside, true);

    onCleanup(() => {
      shape.stop();
      unlisten();
      morph = null;
      node.style.opacity = "";
      document.removeEventListener("pointerdown", outside, true);
    });
  },
  { flush: "post" },
);

onUnmounted(() => {
  cancelAnimationFrame(frame);
  morph?.stop();
  morph = null;
});

/** Whether a card this tall, falling from the trigger, would pass the window's foot or be cut off by what it's in, with more room above. */
function rises(trigger: HTMLElement, height: number): boolean {
  const at = trigger.getBoundingClientRect();
  let top = 0;
  let bottom = innerHeight;
  for (let around = trigger.parentElement; around; around = around.parentElement) {
    const flow = getComputedStyle(around).overflowY;
    if (!flow || flow === "visible") continue;
    const rect = around.getBoundingClientRect();
    top = Math.max(top, rect.top);
    bottom = Math.min(bottom, rect.bottom);
  }
  const below = bottom - at.top - height;
  const above = at.bottom - height - top;
  return below < 8 && above > below;
}
</script>

<template>
  <div :class="cx('lg-menu')">
    <Button
      ref="trigger"
      :aria-label="props.label"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="phase = open ? 'leaving' : 'open'"
    >
      <template #icon>
        <span v-if="typeof icon === 'string'" v-html="icon" />
        <component :is="icon" v-else />
      </template>
    </Button>
    <div
      v-if="mounted"
      ref="card"
      role="menu"
      :aria-label="props.label"
      :aria-hidden="ahead || undefined"
      class="lg-menu-card"
      :data-phase="phase"
      data-lg-extent=""
      :data-align="props.align"
    >
      <MenuSurface ref="surface" />
      <span ref="glyph" class="lg-menu-glyph" aria-hidden>
        <span v-if="typeof icon === 'string'" v-html="icon" />
        <component :is="icon" v-else />
      </span>
      <div ref="content" role="none" class="lg-menu-content">
        <span ref="plate" class="lg-menu-plate" aria-hidden />
        <MenuRows :items="props.items" />
      </div>
    </div>
  </div>
</template>
