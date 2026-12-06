<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";

import { useControllable } from "../composables";
import { held } from "../internal/hold";
import { boxUnits, createLens, liftAhead, quiet, understudy, unseen, type LensOptions } from "../internal/lens";
import { createOpticLens, drawsGlass, type Optic } from "../internal/optics";
import { kindOf, rehearsing, type Rehearsal } from "../internal/refraction";
import { createSpring, type Spring } from "../internal/spring";

const props = withDefaults(defineProps<{ checked?: boolean; defaultChecked?: boolean; disabled?: boolean }>(), {
  defaultChecked: false,
  checked: undefined,
});
const emit = defineEmits<{ "update:checked": [checked: boolean]; checkedChange: [checked: boolean] }>();

const el = ref<HTMLButtonElement | null>(null);
const bed = ref<HTMLSpanElement | null>(null);
const track = ref<HTMLSpanElement | null>(null);
const inset = ref<HTMLSpanElement | null>(null);
const fill = ref<HTMLSpanElement | null>(null);
const insetFill = ref<HTMLSpanElement | null>(null);
const thumb = ref<HTMLSpanElement | null>(null);
const face = ref<HTMLSpanElement | null>(null);

const [checked, setChecked] = useControllable(
  () => props.checked,
  props.defaultChecked,
  (next) => {
    emit("update:checked", next);
    emit("checkedChange", next);
  },
);

// How far the thumb travels across the track: 57.9 of the 160 it's drawn at, at the scale it's shown at (see
// --lg-scale in styles.css), which makes the switch a whole 26px high and its thumb sit level in it.
const TRAVEL = 57.9 * (26 / 67);
const unit = (value: number) => Math.min(1, Math.max(0, value));

// Lifted, the thumb is a lens. As in Aave's switch, it shows the track drawn
// a little smaller, ringed by the glass, and bent at its rim.
const LENS: LensOptions = { strength: 0.45, strengthProperty: "--lg-switch-bend", dispersion: 1, depth: 2, dome: 6, splay: 0.4 };

// WebKit filters too slowly to keep up with a drag, so there the thumb draws
// the same lens (see optics.ts): the track a little smaller, bent at its rim.
const OPTIC: Optic["tune"] = { depth: 0.35, bend: 0.6, dispersion: 0.5, blur: 1, zoom: 0.8, saturate: 1.45, rim: 0.9 };

const STEPS = 20;

/**
 * Draws a switch's first lift ahead of its first press, where it can't be
 * seen: while the page is idle a copy of the switch, all but transparent and
 * out of reach, lifts its thumb once along its track, a step each frame.
 */
function rehearse(node: HTMLButtonElement, travel: () => number, busy: () => boolean): Rehearsal {
  let copy: HTMLElement | null = null;
  let lens: ReturnType<typeof createLens> | null = null;
  let frame = 0;
  const end = () => {
    cancelAnimationFrame(frame);
    lens?.destroy();
    copy?.remove();
    lens = copy = null;
  };
  const run = (done: (drew?: boolean) => void) => {
    if (quiet() || busy() || unseen(node)) return done();
    copy = understudy(node);
    const part = (selector: string) => copy!.querySelector<HTMLElement>(selector)!;
    const copyThumb = part(".lg-switch-thumb");
    const copyFace = part(".lg-thumb-face");
    lens = createLens(copyThumb, part(".lg-switch-inset"), LENS, part(".lg-switch-bed"));
    let step = 0;
    frame = requestAnimationFrame(function next() {
      if (step === STEPS) {
        end();
        return done(true);
      }
      const amount = ++step / STEPS;
      copyThumb.style.transform = `translate(${amount * travel()}px, -50%) scale(${0.65 + 0.25 * amount})`;
      copyFace.style.opacity = String(1 - 0.85 * amount);
      copy!.style.setProperty("--lg-lift", String(amount));
      lens!.setActive(true);
      lens!.update();
      frame = requestAnimationFrame(next);
    });
  };
  return rehearsing(run, end, () => kindOf(node, node.querySelector(".lg-switch-thumb")!), node);
}

// What the springs read: kept in step with the props as they change.
const latest = { checked: checked.value, setChecked, travel: TRAVEL };
let springs: { position: Spring; color: Spring } | null = null;
let rehearsal: Rehearsal | null = null;

watch(checked, (now) => {
  latest.checked = now;
  springs?.position.set(now ? 1 : 0);
  springs?.color.set(now ? 1 : 0);
});

onMounted(() => {
  const node = el.value!;
  const fills = [fill.value!, insetFill.value!];
  const thumbEl = thumb.value!;
  const faceEl = face.value!;
  const filtered = () => createLens(thumbEl, inset.value!, LENS, bed.value!);
  const drawn = boxUnits() && drawsGlass();
  const lens = drawn
    ? createOpticLens(thumbEl, null, LENS, {
        layers: () => [track.value!, fill.value!],
        replaces: bed.value!,
        tune: OPTIC,
        instead: filtered,
      })
    : filtered();
  let x = 0;
  let scale = 0.65;
  const paint = () => {
    thumbEl.style.transform = `translate(${x}px, -50%) scale(${scale})`;
    lens.update();
  };

  const initial = latest.checked ? 1 : 0;
  const position = createSpring(initial, 1000, 80, (value) => {
    x = value * latest.travel;
    paint();
  });
  const color = createSpring(initial, 1000, 80, (value) => {
    for (const each of fills) each.style.opacity = String(unit(value));
  });
  const lift = createSpring(0, 2000, 80, (value) => {
    scale = 0.65 + 0.25 * value;
    faceEl.style.opacity = String(1 - 0.85 * unit(value));
    node.style.setProperty("--lg-lift", String(unit(value)));
    lens.setActive(value > 0.01);
    paint();
  });
  springs = { position, color };
  position.paint();
  color.paint();
  lift.paint();

  let gesture: { id: number; x: number; y: number; from: number; moved: boolean; at: number; box: DOMRect; scale: number } | null = null;
  let ignoreClick = false;
  // The first lift is readied ahead of the first press: drawn glass by a lift
  // too small to see, a filter's on a copy (see rehearse).
  const busy = () => !!gesture || node.disabled;
  const ready = drawn ? liftAhead((amount) => lift.set(amount, true), busy) : (rehearsal = rehearse(node, () => latest.travel, busy));

  const sync = () => {
    position.set(latest.checked ? 1 : 0);
    color.set(latest.checked ? 1 : 0);
  };

  const settle = (next?: boolean) => {
    const old = gesture;
    gesture = null;
    lift.set(0);
    if (old && node.hasPointerCapture(old.id)) node.releasePointerCapture(old.id);
    if (next === undefined || next === latest.checked) return sync();
    latest.setChecked(next);
    requestAnimationFrame(sync);
  };

  const down = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0 || node.disabled) return;
    event.preventDefault();
    ignoreClick = false;
    const box = node.getBoundingClientRect();
    gesture = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      from: latest.checked ? 1 : 0,
      moved: false,
      at: performance.now(),
      box,
      // The pointer moves in the screen's pixels and the thumb in the
      // switch's own: a zoomed or scaled switch's are larger or smaller.
      scale: node.offsetWidth && box.width ? box.width / node.offsetWidth : 1,
    };
    node.setPointerCapture(event.pointerId);
    lift.set(1);
  };

  const move = (event: PointerEvent) => {
    if (event.pointerId !== gesture?.id) return;
    const dx = (event.clientX - gesture.x) / gesture.scale;
    const dy = Math.abs(event.clientY - gesture.y);
    // A quick vertical swipe is a scroll; once held, the switch keeps it.
    if (!held(gesture.at, gesture.moved) && dy > 10 && dy > Math.abs(dx) + 4) {
      ignoreClick = true;
      return settle();
    }
    if (!gesture.moved && Math.abs(dx) < 4) return;
    gesture.moved = true;
    const value = gesture.from + dx / latest.travel;
    const overshoot = value < 0 ? value : value > 1 ? value - 1 : 0;
    position.set(unit(value) + overshoot / 22);
    color.set(value > 0.5 ? 1 : 0);
  };

  const up = (event: PointerEvent) => {
    if (event.pointerId !== gesture?.id) return;
    ignoreClick = true;
    const { from, x: fromX, moved, box, scale } = gesture;
    const value = from + (event.clientX - fromX) / scale / latest.travel;
    // A drag lands where it's let go; a tap only counts on the switch.
    const near = event.clientY >= box.top - 24 && event.clientY <= box.bottom + 24;
    settle(moved ? value > 0.5 : near ? !latest.checked : undefined);
  };

  const keep = (event: TouchEvent) => {
    if (gesture && event.cancelable && held(gesture.at, gesture.moved)) event.preventDefault();
  };

  const cancel = () => {
    if (!gesture) return;
    ignoreClick = true;
    settle();
  };

  const click = () => {
    if (ignoreClick) ignoreClick = false;
    else if (!node.disabled) latest.setChecked(!latest.checked);
  };

  node.addEventListener("pointerdown", down);
  node.addEventListener("pointermove", move);
  node.addEventListener("pointerup", up);
  node.addEventListener("pointercancel", cancel);
  node.addEventListener("lostpointercapture", cancel);
  node.addEventListener("touchmove", keep, { passive: false });
  node.addEventListener("click", click);
  onUnmounted(() => {
    springs = null;
    rehearsal = null;
    ready();
    [position, color, lift].forEach((spring) => spring.stop());
    lens.destroy();
    node.removeEventListener("pointerdown", down);
    node.removeEventListener("pointermove", move);
    node.removeEventListener("pointerup", up);
    node.removeEventListener("pointercancel", cancel);
    node.removeEventListener("lostpointercapture", cancel);
    node.removeEventListener("touchmove", keep);
    node.removeEventListener("click", click);
  });
});

// A switch that was disabled as the page went idle rehearses once it no longer is.
watch(
  () => props.disabled,
  (disabled) => {
    if (!disabled) rehearsal?.retry();
  },
);
</script>

<template>
  <button ref="el" type="button" role="switch" :aria-checked="checked" class="lg-switch">
    <span ref="bed" class="lg-switch-bed" aria-hidden>
      <span ref="track" class="lg-switch-track">
        <span ref="fill" class="lg-switch-fill" />
      </span>
    </span>
    <span ref="inset" class="lg-switch-bed lg-switch-inset" aria-hidden>
      <span class="lg-switch-track">
        <span ref="insetFill" class="lg-switch-fill" />
      </span>
    </span>
    <span ref="thumb" class="lg-switch-thumb" aria-hidden>
      <span ref="face" class="lg-thumb-face" />
    </span>
  </button>
</template>
