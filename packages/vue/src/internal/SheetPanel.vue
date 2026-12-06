<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useSlots, watch } from "vue";

import { useRefraction } from "../composables";
import { AHEAD, hide, lock } from "./modal";
import ScrollEdges from "./ScrollEdges.vue";
import type { SheetSnapPoint } from "./sheet";
import { createSpring } from "./spring";
import Button from "../components/Button.vue";

const props = defineProps<{
  /** Whether it's only being drawn ahead of its first opening: empty, unseen, and gone once it has come up. */
  ahead: boolean;
  open: boolean;
  snapPoints?: SheetSnapPoint[];
  activeSnapPoint?: SheetSnapPoint | null;
  dismissible: boolean;
  fadeFromIndex?: number;
  handle: boolean;
  fullWidth: boolean;
  title?: string;
  titleId: string;
  closeButton: boolean;
  points: string;
}>();
const emit = defineEmits<{ ask: [open: boolean]; left: []; drawn: []; snap: [snapPoint: SheetSnapPoint | null] }>();

// How far past its lowest snap point, as a share of the way to closed, a
// slow drag has to leave it to close it, and how fast, in pixels a
// millisecond, a flick has to be to take it to the next stop whatever the
// distance.
const CLOSE = 0.25;
const FLICK = 0.4;
// A press becomes a drag once it has moved this far.
const SLOP = 4;
// For this long after what it holds was last scrolled, in milliseconds, a
// finger there doesn't drag the sheet: a scroll thrown to its top isn't
// carried on into the sheet. As vaul's drawer.
const SCROLL_LOCK = 100;
// Settling of its own accord it doesn't overshoot; let go of, it has the
// drag's force to spend, and springs a little past.
const SETTLE = [380, 39] as const;
const THROWN = [380, 31] as const;

const clamp = (value: number): number => Math.min(1, Math.max(0, value));

// Past where it can go it follows at a falling share of the drag, as a
// scroll view does past its end.
const band = (past: number, room: number): number => (1 - 1 / ((past * 0.55) / room + 1)) * room;

const panel = ref<HTMLDivElement | null>(null);
const scrim = ref<HTMLDivElement | null>(null);
const body = ref<HTMLDivElement | null>(null);
const resize = ref<() => void>(() => {});
// Frosted, not bent: a sheet is too much glass to bend each frame it moves.
useRefraction(panel, false, false);

const slots = useSlots();
const resizes = computed(() => !props.ahead && props.points.includes(","));
const barred = computed(() => props.title != null || props.closeButton || !!slots.action);

let settleFn: (() => void) | null = null;
let nextFn: (() => void) | null = null;
let frame = 0;
let stop: (() => void) | null = null;

onMounted(() => {
  const sheet = panel.value!;
  const root = sheet.closest("dialog")!;
  const veil = scrim.value!;
  if (!props.ahead && !root.open) {
    // A dialog gives the focus, as it opens, to the first thing in it that takes it. Where that would be the grabber,
    // which is there to be dragged, the sheet opened with a ring round its grabber. The grabber is passed over for
    // that moment: the focus goes to what the sheet holds, or to the sheet itself, as it does in one with no heights
    // to move between, and the grabber is a Tab away as before.
    const grabber = sheet.querySelector<HTMLButtonElement>(":scope > button.lg-sheet-handle");
    if (grabber) grabber.disabled = true;
    root.showModal();
    if (grabber) grabber.disabled = false;
  }

  // Where the panel sits, in pixels down from its tallest: `rests` holds
  // each snap point's place, lowest first, and `closed` is out of sight.
  let rests = [0];
  let closed = 0;
  let at = 0;
  let y = 0;
  let leaving = false;
  let gone = false;

  const measure = () => {
    const { snapPoints, activeSnapPoint } = props;
    const heights = snapPoints?.length ? snapPoints.map((point) => (typeof point === "number" ? point * window.innerHeight : parseFloat(point))) : null;
    // Full width, the panel hangs a tail below the window's bottom edge,
    // so springing a little past its rest shows no gap: a height is of
    // what can be seen, the tail apart.
    sheet.style.height = "";
    const below = Math.max(0, sheet.offsetTop + sheet.offsetHeight - root.clientHeight);
    sheet.style.height = heights ? `${Math.max(...heights) + below}px` : "";
    const height = sheet.offsetHeight - below;
    rests = heights ? heights.map((visible) => Math.max(0, height - visible)) : [0];
    closed = root.clientHeight - sheet.offsetTop + 48;
    const chosen = snapPoints && activeSnapPoint != null ? snapPoints.indexOf(activeSnapPoint) : -1;
    if (chosen >= 0) at = chosen;
    at = Math.min(at, rests.length - 1);
  };

  const paint = (value: number) => {
    y = value;
    sheet.style.transform = `translateY(${value}px)`;
    // The page dims as far as the sheet has come, so the two never part,
    // caught and turned back mid-way as much as left alone.
    // As an iPad's sheet, the page isn't dimmed until it's at its tallest,
    // unless it's told where to dim from.
    const from = Math.min(props.fadeFromIndex ?? rests.length - 1, rests.length - 1);
    const [clear, dim] = from > 0 ? [rests[from - 1]!, rests[from]!] : [closed, rests[0]!];
    veil.style.opacity = String(clamp((clear - value) / Math.max(1, clear - dim)));
    // Gone once it's out of sight, shadow and all, not when the spring has
    // crept its last fraction of a pixel: the page is held until then.
    if (leaving && value >= closed - 8 && !gone) {
      gone = true;
      if (root.open) root.close();
      emit("left");
    }
  };

  if (props.ahead) {
    const show = hide(root);
    measure();
    let step = 0;
    frame = requestAnimationFrame(function next() {
      if (step === AHEAD) return emit("drawn");
      paint(closed + (rests[at]! - closed) * (++step / AHEAD));
      frame = requestAnimationFrame(next);
    });
    stop = () => {
      cancelAnimationFrame(frame);
      show();
    };
    return;
  }

  const release = lock();
  const spring = createSpring(0, ...SETTLE, paint);

  const rest = (velocity?: number) => {
    const top = at === rests.length - 1;
    if (top) sheet.dataset.top = "";
    else delete sheet.dataset.top;
    const [stiffness, damping] = velocity === undefined ? SETTLE : THROWN;
    spring.tune(stiffness, damping);
    spring.set(rests[at]!, false, velocity);
  };
  // `under` is what a finger that came down there would scroll, innermost first.
  let drag: { id: number; from: number; start: number; held: boolean; trail: [number, number][]; under: Element[] } | null = null;
  // When anything it holds was last scrolled.
  let scrolledAt = -Infinity;
  const settle = (velocity?: number) => {
    leaving = !props.open;
    // Held, it stays under the pointer: where it goes is settled on release.
    if (drag?.held) return;
    if (!leaving) return rest(velocity);
    spring.tune(...SETTLE);
    spring.set(closed, false, velocity);
  };
  settleFn = () => (measure(), settle());
  // The grabber, pressed, takes it to its next height up, and from the
  // tallest back to the lowest: how a keyboard moves it.
  nextFn = () => {
    if (leaving || rests.length < 2) return;
    at = (at + 1) % rests.length;
    rest();
    emit("snap", props.snapPoints?.[at] ?? null);
  };
  resize.value = nextFn;

  measure();
  spring.set(closed, true);
  settle();

  // Resized, it's put where it now belongs: at once if it was resting,
  // and on its way there still if it was moving.
  let size = sheet.offsetHeight;
  const fit = () => {
    const resting = y === (leaving ? closed : rests[at]);
    measure();
    if (!drag?.held) spring.set(leaving ? closed : rests[at]!, resting);
  };
  window.addEventListener("resize", fit);
  const sized = new ResizeObserver(() => {
    if (sheet.offsetHeight === size) return;
    size = sheet.offsetHeight;
    fit();
  });
  sized.observe(sheet);

  const down = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0 || gone) return;
    const target = event.target as Element;
    if (target.closest("input, textarea, select, [contenteditable], [data-lg-no-drag]")) return;
    // What it holds scrolls under a finger once it's at its tallest, and
    // anything of its own that scrolls does at any height: whether the
    // finger scrolls it or drags the sheet is settled as it moves (see
    // `claim`). A mouse doesn't scroll by dragging, so it drags the sheet,
    // as the grabber and anything that doesn't scroll always do.
    const under: Element[] = [];
    if (event.pointerType !== "mouse") {
      for (let box: Element | null = target; box && box !== sheet; box = box.parentElement) {
        if (box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY)) under.push(box);
      }
    }
    drag = { id: event.pointerId, from: y, start: event.clientY, held: false, trail: [], under };
    // Followed across the window: a drag up by the grabber leaves the
    // panel before it has moved far enough to be one.
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };
  // An image or a link under the pointer would be picked up to drag off the
  // page, which ends the pointer's own drag.
  const held = (event: DragEvent) => {
    if (drag) event.preventDefault();
  };
  const unfollow = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
  };

  // Whether the press under way has become a drag of the sheet: it has once
  // it's moved past the slop. A finger on something that scrolls is the
  // exception, as on vaul's drawer: it drags the sheet only when it's drawn
  // down from the very top of everything under it that scrolls, and not
  // just after any of it was scrolled; any other way it's the scrolling's,
  // and the sheet lets go of it.
  const claim = (clientY: number, time: number): boolean => {
    if (!drag) return false;
    if (drag.held) return true;
    const by = clientY - drag.start;
    if (Math.abs(by) < SLOP) return false;
    if (drag.under.length) {
      const down = by > 0 && drag.under.every((box) => box.scrollTop <= 0) && time - scrolledAt > SCROLL_LOCK;
      if (!down) {
        drag = null;
        unfollow();
        return false;
      }
    }
    drag.held = true;
    // From the edge of the slop, not from wherever this move landed: a
    // browser that reports a finger in big steps would leave the panel a
    // whole step behind it.
    drag.start += Math.sign(by) * SLOP;
    drag.from = y;
    spring.stop();
    // Caught on its way out, it's asked back in, as it's caught on its way in.
    if (leaving) {
      leaving = false;
      emit("ask", true);
    }
    sheet.setPointerCapture(drag.id);
    sheet.dataset.dragging = "";
    // A mouse that came down on text began selecting it before this was a drag.
    getSelection()?.removeAllRanges();
    return true;
  };

  const move = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    if (!claim(event.clientY, event.timeStamp) || !drag) return;
    const top = rests[rests.length - 1]!;
    const low = rests[0]!;
    const room = Math.max(1, sheet.offsetHeight);
    let next = drag.from + event.clientY - drag.start;
    if (next < top) next = top - band(top - next, room);
    else if (!props.dismissible && next > low) next = low + band(next - low, room);
    drag.trail.push([event.timeStamp, event.clientY]);
    if (drag.trail.length > 6) drag.trail.shift();
    // Through the spring, so it's let go of from where it was dragged to.
    spring.set(next, true);
  };

  const end = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    const { held: dragged, trail } = drag;
    drag = null;
    unfollow();
    if (!dragged) return;
    delete sheet.dataset.dragging;
    if (sheet.hasPointerCapture(event.pointerId)) sheet.releasePointerCapture(event.pointerId);
    // The press that dragged it isn't also a click on what it started on.
    const swallow = (click: Event) => click.stopPropagation();
    sheet.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => sheet.removeEventListener("click", swallow, { capture: true }));

    // Its speed over the last tenth of a second, in pixels a millisecond.
    const recent = trail.filter(([time]) => event.timeStamp - time <= 100);
    const [first, last] = [recent[0], recent[recent.length - 1]];
    const speed = first && last && last[0] > first[0] ? (last[1] - first[1]) / (last[0] - first[0]) : 0;

    const { dismissible, snapPoints } = props;
    // Caught on its way out but not taken back by its owner, it goes on out.
    if (!props.open) return settle(speed * 1000);
    const low = rests[0]!;
    let to: number | "closed";
    if (Math.abs(speed) > FLICK) {
      // A flick goes to the next stop the way it was thrown: the snap
      // points run lowest first, so the next one down is the last below.
      const places = rests.map((_, index) => index);
      const next = speed > 0 ? places.filter((index) => rests[index]! > y + 1).pop() : places.find((index) => rests[index]! < y - 1);
      to = next ?? (speed < 0 ? rests.length - 1 : dismissible ? "closed" : 0);
    } else {
      to = rests.reduce((nearest, place, index) => (Math.abs(place - y) < Math.abs(rests[nearest]! - y) ? index : nearest), 0);
      if (dismissible && y - low > CLOSE * (closed - low)) to = "closed";
    }
    if (to === "closed") {
      // Heads home until it's told it's closed, which an owner that
      // refuses leaves it at.
      rest(speed * 1000);
      return emit("ask", false);
    }
    const moved = to !== at;
    at = to;
    rest(speed * 1000);
    if (moved) emit("snap", snapPoints?.[at] ?? null);
  };

  // A finger that's dragging the sheet from something that scrolls mustn't
  // scroll that too: a browser that starts to scroll takes the finger for
  // itself, and the sheet hears no more of it. Only this can stop it, as
  // touch-action can't say "not down from the top": each move of a finger
  // the sheet has claimed is kept from scrolling.
  const touch = (event: TouchEvent) => {
    const finger = event.changedTouches[0];
    if (finger && claim(finger.clientY, event.timeStamp) && event.cancelable) event.preventDefault();
  };
  const scrolled = (event: Event) => {
    scrolledAt = event.timeStamp;
  };

  const cancel = (event: Event) => {
    event.preventDefault();
    if (props.dismissible && props.open) emit("ask", false);
  };
  // Closed some other way, as by a second Escape, it says so. The event
  // comes late: by then the dialog may be showing again.
  const shut = () => {
    if (gone || root.open) return;
    gone = true;
    if (props.open) emit("ask", false);
    emit("left");
  };
  // Asked once: not again by a second press or key while it's on its way out.
  const outside = () => props.dismissible && props.open && emit("ask", false);

  sheet.addEventListener("pointerdown", down);
  sheet.addEventListener("touchmove", touch, { passive: false });
  // Scrolling isn't heard of from above what scrolls, but on the way down to it.
  sheet.addEventListener("scroll", scrolled, { capture: true, passive: true });
  sheet.addEventListener("dragstart", held);
  root.addEventListener("cancel", cancel);
  root.addEventListener("close", shut);
  veil.addEventListener("click", outside);

  stop = () => {
    settleFn = null;
    nextFn = null;
    gone = true;
    spring.stop();
    sized.disconnect();
    window.removeEventListener("resize", fit);
    sheet.removeEventListener("pointerdown", down);
    sheet.removeEventListener("touchmove", touch);
    sheet.removeEventListener("scroll", scrolled, { capture: true });
    sheet.removeEventListener("dragstart", held);
    unfollow();
    root.removeEventListener("cancel", cancel);
    root.removeEventListener("close", shut);
    veil.removeEventListener("click", outside);
    release();
    if (root.open) root.close();
  };
});

onUnmounted(() => {
  cancelAnimationFrame(frame);
  stop?.();
  stop = null;
});

watch(
  () => [props.open, props.activeSnapPoint, props.points] as const,
  () => settleFn?.(),
);
</script>

<template>
  <div ref="scrim" class="lg-sheet-scrim" />
  <div ref="panel" class="lg-glass lg-sheet-panel" :data-full-width="props.fullWidth ? '' : undefined">
    <div v-if="props.handle && !resizes" class="lg-sheet-handle" aria-hidden="true" />
    <div class="lg-scroll lg-sheet-scroll">
      <div ref="body" class="lg-sheet-body"><slot /></div>
      <ScrollEdges v-if="!props.ahead" :view="body" :bar="barred" />
    </div>
    <!-- After what it holds, though drawn above it, so focus goes to that first as it opens. -->
    <button v-if="props.handle && resizes" type="button" class="lg-sheet-handle" aria-label="Resize" @click="resize()" />
    <div v-if="!props.ahead && barred" class="lg-sheet-bar">
      <h2 v-if="props.title != null" :id="props.titleId" class="lg-sheet-title">{{ props.title }}</h2>
      <Button
        v-if="props.closeButton"
        class="lg-sheet-close"
        :data-side="$slots.action ? 'near' : 'far'"
        aria-label="Close"
        @click="props.open && emit('ask', false)"
      >
        <template #icon>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
          </svg>
        </template>
      </Button>
      <div v-if="$slots.action" class="lg-sheet-action"><slot name="action" /></div>
    </div>
  </div>
</template>
