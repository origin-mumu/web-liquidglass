<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";

import { useControllable } from "../composables";
import { createLens, quiet, understudy, unseen, type Lens, type LensOptions } from "../internal/lens";
import { createOpticLens, drawsGlass, drawsWhole, type Optic } from "../internal/optics";
import { findBackdrop, kindOf, onBackdropChange, rehearsing, type Rehearsal } from "../internal/refraction";
import { createSpring } from "../internal/spring";

const props = withDefaults(
  defineProps<{
    value?: number;
    defaultValue?: number;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    name?: string;
  }>(),
  { min: 0, max: 100, step: 1 },
);
const emit = defineEmits<{ "update:value": [value: number]; valueChange: [value: number] }>();

// Lifted, the thumb is a lens. As in Aave's slider, it shows the track
// thicker, as if magnified, bent at its rim.
// --lg-slider-bend overrides the strength.
const LENS: LensOptions = {
  strength: 0.75,
  strengthProperty: "--lg-slider-bend",
  dispersion: 0.65,
  depth: 2,
  dome: 5,
  splay: 0.5,
};

// Drawn, the lifted thumb is a shallow dome: the track swells under it, and
// what's behind bends at its rim.
const OPTIC: Optic["tune"] = { depth: 0.3, bend: 2.6, dispersion: -0.4, blur: 0.3, zoom: 1.08, rim: 0.9 };

const root = ref<HTMLDivElement | null>(null);
const input = ref<HTMLInputElement | null>(null);
const bed = ref<HTMLSpanElement | null>(null);
const track = ref<HTMLSpanElement | null>(null);
const fill = ref<HTMLSpanElement | null>(null);
const magnified = ref<HTMLSpanElement | null>(null);
const thumb = ref<HTMLSpanElement | null>(null);
const face = ref<HTMLSpanElement | null>(null);

const [value, setValue] = useControllable<number>(
  () => props.value,
  props.defaultValue ?? props.min,
  (next) => {
    emit("update:value", next);
    emit("valueChange", next);
  },
);
const progress = computed(() => (props.max > props.min ? Math.min(1, Math.max(0, (value.value - props.min) / (props.max - props.min))) : 0));

let lens: Lens | null = null;
let rehearsal: Rehearsal | null = null;

interface Parts {
  thumb: HTMLElement;
  bed: HTMLElement;
  magnified: HTMLElement;
  track: HTMLElement;
  fill: HTMLElement;
}

// Where there's WebGL the thumb draws the track it shows, a little thicker
// as if magnified, and any picture marked behind the slider with it;
// elsewhere it filters that track.
function lensOf(parts: Parts, behind: HTMLElement | null): Lens {
  const filtered = () => createLens(parts.thumb, parts.magnified, LENS, parts.bed);
  if (!drawsGlass()) return filtered();
  return createOpticLens(parts.thumb, behind && drawsWhole(behind) ? behind : null, LENS, {
    layers: () => [parts.track, parts.fill],
    replaces: parts.bed,
    tune: OPTIC,
    instead: filtered,
  });
}

const STEPS = 20;

/**
 * Draws a slider's first lift ahead of its first press, where it can't be
 * seen, as a switch's is (see switch.tsx): while the page is idle a copy of
 * the slider, all but transparent and out of reach, lifts its thumb once, a
 * step each frame, and is gone. Returns a function that calls it off.
 */
function rehearse(node: HTMLElement, busy: () => boolean): Rehearsal {
  let copy: HTMLElement | null = null;
  let instance: Lens | null = null;
  let frame = 0;
  const end = () => {
    cancelAnimationFrame(frame);
    instance?.destroy();
    copy?.remove();
    instance = copy = null;
  };
  const run = (done: (drew?: boolean) => void) => {
    if (quiet() || busy() || unseen(node)) return done();
    copy = understudy(node);
    // What the slider's own lens has drawn stays with the slider.
    for (const drawn of copy.querySelectorAll(".lg-drawn")) drawn.remove();
    const part = (selector: string) => copy!.querySelector<HTMLElement>(selector)!;
    const copyThumb = part(".lg-slider-thumb");
    const copyFace = part(".lg-thumb-face");
    instance = lensOf(
      {
        thumb: copyThumb,
        bed: part(".lg-slider-bed:not(.lg-slider-magnified)"),
        magnified: part(".lg-slider-magnified"),
        track: part(".lg-slider-magnified .lg-slider-track"),
        fill: part(".lg-slider-magnified .lg-slider-fill"),
      },
      findBackdrop(node),
    );
    const clear = drawsGlass() ? 0.95 : 0.85;
    let step = 0;
    frame = requestAnimationFrame(function next() {
      if (step === STEPS) {
        end();
        return done(true);
      }
      const amount = ++step / STEPS;
      copyThumb.style.scale = String(0.6 + 0.4 * amount);
      copy!.style.setProperty("--lg-lift", String(amount));
      copyFace.style.opacity = String(1 - clear * amount);
      instance!.setActive(true);
      instance!.update();
      frame = requestAnimationFrame(next);
    });
  };
  return rehearsing(run, end, () => kindOf(node, node.querySelector(".lg-slider-thumb")!), node);
}

onMounted(() => {
  const node = root.value!;
  const control = input.value!;
  const thumbEl = thumb.value!;
  const faceEl = face.value!;
  const drawn = drawsGlass();
  let behind = findBackdrop(node);
  lens = lensOf(
    {
      thumb: thumbEl,
      bed: bed.value!,
      magnified: magnified.value!,
      track: track.value!,
      fill: fill.value!,
    },
    behind,
  );
  let active = false;
  // A page may put other content behind the slider: the thumb then bends that.
  const stopFinding = onBackdropChange(() => {
    const found = findBackdrop(node);
    if (!drawn || found === behind) return;
    behind = found;
    lens!.destroy();
    lens = lensOf(
      {
        thumb: thumbEl,
        bed: bed.value!,
        magnified: magnified.value!,
        track: track.value!,
        fill: fill.value!,
      },
      behind,
    );
    lens.setActive(active);
    lens.update();
  });
  const spring = createSpring(0, 2000, 80, (amount) => {
    const lifted = Math.min(1, Math.max(0, amount));
    thumbEl.style.scale = String(0.6 + 0.4 * amount);
    node.style.setProperty("--lg-lift", String(lifted));
    // Drawn, the lifted glass is nearly clear, as the system's is.
    faceEl.style.opacity = String(1 - (drawn ? 0.95 : 0.85) * lifted);
    lens!.setActive((active = amount > 0.01));
    lens!.update();
  });

  let held = false;
  const hold = () => {
    if (control.disabled) return;
    held = true;
    spring.set(1);
  };
  const release = () => {
    held = false;
    spring.set(0);
  };
  // The first lift is readied ahead of the first press, on a copy (see rehearse).
  rehearsal = rehearse(node, () => held || control.disabled);
  const ready = rehearsal;
  const ends = ["pointerup", "pointercancel", "lostpointercapture", "blur"] as const;

  control.addEventListener("pointerdown", hold);
  ends.forEach((type) => control.addEventListener(type, release));
  window.addEventListener("pointerup", release);

  onUnmounted(() => {
    spring.stop();
    rehearsal = null;
    ready();
    stopFinding();
    lens?.destroy();
    lens = null;
    control.removeEventListener("pointerdown", hold);
    ends.forEach((type) => control.removeEventListener(type, release));
    window.removeEventListener("pointerup", release);
  });
});

// A slider that was disabled as the page went idle rehearses once it no longer is.
watch(
  () => props.disabled,
  (disabled) => {
    if (!disabled) rehearsal?.retry();
  },
);

// The thumb follows the value through layout; keep the lens under it.
watch(progress, () => lens?.update(), { flush: "post" });

const style = computed(() => ({ "--lg-progress": progress.value }));
</script>

<template>
  <div ref="root" class="lg-slider" :style="style">
    <span ref="bed" class="lg-slider-bed" aria-hidden>
      <span class="lg-slider-track"><span class="lg-slider-fill" /></span>
    </span>
    <span ref="magnified" class="lg-slider-bed lg-slider-magnified" aria-hidden>
      <span ref="track" class="lg-slider-track"><span ref="fill" class="lg-slider-fill" /></span>
    </span>
    <span ref="thumb" class="lg-slider-thumb" aria-hidden>
      <span ref="face" class="lg-thumb-face" />
    </span>
    <input
      ref="input"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="value"
      :disabled="disabled"
      :name="name"
      @input="setValue(($event.target as HTMLInputElement).valueAsNumber)"
    />
  </div>
</template>
