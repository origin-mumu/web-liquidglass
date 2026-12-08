<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useAttrs, useId, watch, type CSSProperties } from "vue";

import { useControllable, useRefraction } from "../composables";
import { cx } from "../internal/cx";
import { quiet, unseen } from "../internal/lens";
import MenuSurface from "../internal/MenuSurface.vue";
import { kindOf, rehearsing } from "../internal/refraction";
import type { SelectItem } from "../internal/select";
import { createSpring, type Spring } from "../internal/spring";

defineOptions({ inheritAttrs: false });

/**
 * A button of glass that shows one choice and pops up the rest, as a macOS
 * pop-up button: the list is a card of glass under the button, or over it
 * where there's more room. It submits as a select, through a hidden field of
 * its own, and the keys move through the list as they do in one.
 */
const props = withDefaults(
  defineProps<{
    items: SelectItem[];
    value?: string;
    defaultValue?: string;
    disabled?: boolean;
    name?: string;
    /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
    size?: "sm" | "md" | "lg";
  }>(),
  {},
);
const emit = defineEmits<{ "update:value": [value: string]; valueChange: [value: string] }>();

type Phase = "closed" | "ahead" | "open" | "leaving";

const GAP = 6;
const STEPS = 12;
/** The size the list starts out of the button at, of its own. */
const START = 0.5;
/** How far open the list is by the time its glass has faded in whole. */
const FADE = 0.5;
/** The spring the list opens and closes on, its stiffness and damping: quick, and straight to rest. */
const SPRING = [1296, 72] as const;
/** How fast the list is thrown out of the button, in openings a second: moving from its first frame. */
const THROW = 8;
/** How far back towards the button the list goes as it closes, of an opening: it's faded out by there. */
const GIVE = 0.2;

const attrs = useAttrs();
const id = useId();
const root = ref<HTMLSpanElement | null>(null);
const button = ref<HTMLButtonElement | null>(null);
const card = ref<HTMLDivElement | null>(null);
const surface = ref<InstanceType<typeof MenuSurface> | null>(null);
const list = ref<HTMLDivElement | null>(null);
const plate = ref<HTMLSpanElement | null>(null);
const lit = ref(false);
let spring: (Spring & { open(): void; close(): void }) | null = null;
let placeRef: (() => void) | null = null;
let frame = 0;
useRefraction(root);

const initial = computed(() => props.defaultValue ?? props.items[0]?.value ?? "");
const [value, setValue] = useControllable<string>(
  () => props.value,
  initial.value,
  (next) => {
    emit("update:value", next);
    emit("valueChange", next);
  },
);
const chosen = computed(() => props.items.find((item) => item.value === value.value));

const phase = ref<Phase>("closed");
const active = ref<string | null>(null);
const open = computed(() => phase.value === "open");
const mounted = computed(() => phase.value !== "closed");
const ahead = computed(() => phase.value === "ahead");
// Where the card is first laid out: under the button, as it's placed once
// it's there (below), for its glass to find what's behind it from the start.
const laid = ref<CSSProperties | undefined>(undefined);

const reachable = computed(() => props.items.filter((item) => !item.disabled));
const activeItem = computed(() => (open.value ? reachable.value.find((item) => item.value === active.value) : undefined));
const optionId = (item: SelectItem) => `${id}-option-${props.items.indexOf(item)}`;
const activeId = computed(() => (activeItem.value ? optionId(activeItem.value) : undefined));
const theme = computed(() => root.value?.closest("[data-theme]")?.getAttribute("data-theme") ?? undefined);
const portal = computed(() => root.value?.closest("dialog") ?? document.body);
// What the list is called, as the button is: the same name a reader hears.
const named = computed(() => attrs["aria-label"] as string | undefined);

const rootAttrs = computed(() => ({ class: attrs.class as string | undefined, style: attrs.style as string | undefined }));
const fieldAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs;
  return rest;
});

const leave = () => {
  if (phase.value === "open") phase.value = "leaving";
};

// The list opens on the choice, marked, or on the first row there is.
const show = (at: string | null = chosen.value && !chosen.value.disabled ? chosen.value.value : (reachable.value[0]?.value ?? null)) => {
  active.value = at;
  phase.value = "open";
};

const choose = (item: SelectItem) => {
  if (item.value !== value.value) setValue(item.value);
  phase.value = "leaving";
  button.value?.focus();
};

const key = (event: KeyboardEvent) => {
  if (event.defaultPrevented) return;
  const down = event.key === "ArrowDown";
  if (down || event.key === "ArrowUp") {
    event.preventDefault();
    if (!open.value) {
      return show(chosen.value && !chosen.value.disabled ? chosen.value.value : ((down ? reachable.value[0] : reachable.value[reachable.value.length - 1])?.value ?? null));
    }
    if (!reachable.value.length) return;
    const index = reachable.value.findIndex((item) => item.value === active.value);
    const next = index < 0 ? (down ? 0 : reachable.value.length - 1) : (index + (down ? 1 : -1) + reachable.value.length) % reachable.value.length;
    active.value = reachable.value[next]!.value;
  } else if (event.key === "Home" || event.key === "End") {
    if (!open.value) return;
    event.preventDefault();
    const end = reachable.value[event.key === "End" ? reachable.value.length - 1 : 0];
    if (end) active.value = end.value;
  } else if (event.key === "Enter" || event.key === " ") {
    // The keyboard's press, which a button would take as a click: it's the
    // list's here, to open on or to choose with.
    event.preventDefault();
    if (!open.value) return show();
    if (activeItem.value) choose(activeItem.value);
  } else if (event.key === "Escape") {
    if (!open.value) return;
    // The list's to close, not what the button is in.
    event.preventDefault();
    event.stopPropagation();
    leave();
  } else if (event.key === "Tab") {
    if (open.value) leave();
  }
};

// Drawn once while the page is idle, so that its first opening isn't held
// up (see menu.tsx): by what a browser readies to draw the list, and by its
// glass's lens, which is drawn for it then.
let drawn: ((drew?: boolean) => void) | null = null;
watch(phase, (now) => {
  if (now === "ahead") return;
  drawn?.(true);
  drawn = null;
});

onMounted(() => {
  const node = root.value!;
  const stop = rehearsing(
    (done) => {
      if (quiet() || phase.value !== "closed" || unseen(node)) return done();
      drawn = done;
      phase.value = "ahead";
    },
    () => {
      if (phase.value === "ahead") phase.value = "closed";
    },
    () => `select|${value.value}|${props.items.length}|${node.offsetWidth}|${kindOf(node)}`,
    node,
  );
  onUnmounted(stop);

  // A form's reset puts the field back to what it started as, and says so.
  const form = node.closest("form");
  if (form) {
    const reset = () =>
      // Once the form has reset it.
      setTimeout(() => {
        if (value.value !== initial.value) setValue(initial.value);
        if (phase.value === "open") phase.value = "leaving";
      });
    form.addEventListener("reset", reset);
    onUnmounted(() => form.removeEventListener("reset", reset));
  }
});

watch(mounted, (now) => {
  if (!now) {
    laid.value = undefined;
    return;
  }
  const box = root.value?.getBoundingClientRect();
  laid.value = box && { left: `${box.left}px`, top: `${box.bottom + GAP}px`, width: `${box.width}px` };
});

watch(
  [mounted, ahead],
  ([now, drawnAhead], _was, onCleanup) => {
    if (!now) return;
    const node = root.value!;
    const panel = card.value!;
    // Over everything, a dialog's card as well, which would cut it off.
    if (typeof panel.showPopover === "function" && !panel.hasAttribute("popover")) {
      panel.setAttribute("popover", "manual");
      try {
        panel.showPopover();
      } catch {
        // Left where it is: without this, it would be hidden as a popover that isn't shown.
        panel.removeAttribute("popover");
      }
    }
    let over: boolean | null = null;
    // On a phone less than the window can be seen: the keyboard covers its foot, and zoomed in or panned it's a
    // part of it. The list opens in what's left, or it's cut off by what covers the rest.
    const view = window.visualViewport;
    const place = () => {
      const box = node.getBoundingClientRect();
      // Where a fixed thing is put and where a thing is found aren't always measured from the same place. On iOS
      // with the keyboard up, what's fixed is put from the top of the whole window, and what's on the page is found
      // from the top of the part of it that's seen. The card is fixed, so it says how far apart the two are.
      const set = getComputedStyle(panel);
      const found = panel.getBoundingClientRect();
      const [dx, dy] = [found.left - parseFloat(set.left), found.top - parseFloat(set.top)].map((by) => (Number.isFinite(by) ? by : 0)) as [number, number];
      const [top, bottom] = view ? [view.offsetTop + dy, view.offsetTop + dy + view.height] : [0, innerHeight];
      const below = bottom - box.bottom - GAP - 8;
      const above = box.top - top - GAP - 8;
      // On the side it opened on, whatever it comes to hold.
      over ??= panel.offsetHeight > below && above > below;
      panel.dataset.side = over ? "top" : "bottom";
      panel.style.left = `${box.left - dx}px`;
      panel.style.width = `${box.width}px`;
      panel.style.top = over ? "auto" : `${box.bottom + GAP - dy}px`;
      // From the foot of what it's laid out in, which is the window whatever is seen of it (and is without a scrollbar's depth).
      panel.style.bottom = over ? `${(document.documentElement.clientHeight || innerHeight) - box.top + GAP + dy}px` : "auto";
      panel.style.setProperty("--lg-select-room", `${Math.max(80, over ? above : below)}px`);
    };
    // As much of the window comes or goes at once when a keyboard does: the list takes its side again.
    const fit = () => {
      over = null;
      place();
    };
    place();
    placeRef = place;
    addEventListener("scroll", place, true);
    addEventListener("resize", place);
    view?.addEventListener("resize", fit);
    view?.addEventListener("scroll", place);

    const glass = surface.value!.$el as HTMLElement;
    const rows = list.value!;
    const clamp = (at: number) => Math.min(1, Math.max(0, at));
    // The list comes out of the button as one thing, as a Mac's menu does out
    // of the control it hangs from: the glass and what it lists at one scale,
    // about the button's side of it, thrown out and easing to rest, fading in
    // over the first of it. Closing, it fades where it is, drawn a little
    // back. The glass and what's on it fade apart: faded as one, the glass
    // would have only the card to bend.
    let at = 0;
    // Where it's faded out by, once it's been closed.
    let gone: number | null = null;
    const shape = createSpring(0, ...SPRING, (amount) => {
      at = amount;
      const t = clamp(amount);
      const settled = amount === 1;
      const fade = gone === null ? 1 : clamp((amount - gone) / GIVE);
      const scale = settled ? "" : `scale(${START + (1 - START) * t})`;
      glass.style.transform = scale;
      rows.style.transform = scale;
      glass.style.opacity = String(clamp(t / FADE) * fade);
      rows.style.opacity = String(clamp((t - 0.2) / 0.6) * fade * fade);
      rows.style.filter = t === 1 ? "" : `blur(${4 * (1 - t)}px)`;
      if (panel.dataset.phase === "leaving" && fade < 0.03 && phase.value === "leaving") phase.value = "closed";
    });
    const motion = {
      ...shape,
      // Opened again as it closes, it fades back in the way it was fading out.
      open: () => shape.set(1, false, at < 0.05 ? THROW : undefined),
      close() {
        gone = at - GIVE;
        shape.set(gone);
      },
    };
    spring = motion;
    shape.paint();
    if (drawnAhead) {
      // A step further open each frame, however long the frame takes, so every stage is drawn; then gone.
      let step = 0;
      frame = requestAnimationFrame(function next() {
        if (step === STEPS) {
          if (phase.value === "ahead") phase.value = "closed";
          return;
        }
        shape.set(++step / STEPS, true);
        frame = requestAnimationFrame(next);
      });
    } else motion.open();
    panel.inert = drawnAhead;

    onCleanup(() => {
      cancelAnimationFrame(frame);
      shape.stop();
      spring = null;
      placeRef = null;
      removeEventListener("scroll", place, true);
      removeEventListener("resize", place);
      view?.removeEventListener("resize", fit);
      view?.removeEventListener("scroll", place);
    });
  },
  { flush: "post" },
);

watch(phase, (now) => {
  if (!spring) return;
  if (now === "open") spring.open();
  else if (now === "leaving") spring.close();
});

watch(
  () => props.items.length,
  () => placeRef?.(),
  { flush: "post" },
);

// The lit row is a plate that slides from one to the next, as in a menu:
// the first lights up in place.
watch(
  [activeId, () => props.items, mounted],
  () => {
    const marker = plate.value;
    const row = marker && activeId.value ? document.getElementById(activeId.value) : null;
    if (!marker || !row) {
      if (marker) marker.style.opacity = "0";
      lit.value = false;
      return;
    }
    const first = !lit.value;
    lit.value = true;
    marker.style.height = `${row.offsetHeight}px`;
    if (first) marker.style.transition = "none";
    marker.style.transform = `translateY(${row.offsetTop}px)`;
    marker.style.opacity = "1";
    if (first) {
      void marker.offsetWidth;
      marker.style.transition = "";
    }
  },
  { flush: "post" },
);

watch(activeId, (now) => {
  if (now) document.getElementById(now)?.scrollIntoView?.({ block: "nearest" });
});
</script>

<template>
  <span
    ref="root"
    :class="cx('lg-glass lg-select', rootAttrs.class)"
    :style="rootAttrs.style"
    :data-disabled="disabled ? '' : undefined"
    :data-open="open ? '' : undefined"
    :data-size="size"
  >
    <button
      ref="button"
      v-bind="fieldAttrs"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="open ? `${id}-list` : undefined"
      :aria-activedescendant="activeId"
      :disabled="disabled"
      class="lg-select-trigger"
      @click="open ? leave() : show()"
      @keydown="key"
      @blur="leave"
    >
      <!-- Every label in the one cell, as a Mac's pop-up button is as wide as
           its widest item: only what's chosen is seen, and choosing a shorter
           one doesn't pull the button in. The others are drawn by their
           pseudo-element, so the button still says just what it shows. -->
      <span class="lg-select-values">
        <span class="lg-select-value">{{ chosen?.label ?? '' }}</span>
        <span v-for="item in items" :key="item.value" class="lg-select-ghost" :data-label="item.label" aria-hidden="true" />
      </span>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m5 6.5 3-3 3 3M5 9.5l3 3 3-3" /></svg>
    </button>
    <input v-if="name != null" type="hidden" :name="name" :value="value" :disabled="disabled" />    <Teleport v-if="mounted" :to="portal">
      <div
        ref="card"
        class="lg-select-card"
        :data-phase="phase"
        data-lg-extent=""
        :aria-hidden="ahead || undefined"
        :style="laid"
        :data-theme="theme"
        @mousedown.prevent
      >
        <MenuSurface ref="surface" />
        <div ref="list" :id="`${id}-list`" role="listbox" :aria-label="named" class="lg-select-list">
          <span ref="plate" class="lg-menu-plate" aria-hidden />
          <div
            v-for="item in items"
            :id="optionId(item)"
            :key="item.value"
            role="option"
            :aria-selected="item.value === value"
            :aria-disabled="item.disabled || undefined"
            class="lg-select-option"
            :data-active="activeItem === item ? '' : undefined"
            @pointermove="!item.disabled && active !== item.value && (active = item.value)"
            @click="!item.disabled && choose(item)"
          >
            <!-- What's chosen is on the button, as a Mac's pop-up button has
                 it: the list marks nothing, and leaves its rows' width to what
                 they say. -->
            <span>{{ item.label }}</span>
          </div>
        </div>
      </div>
    </Teleport>
  </span>
</template>
