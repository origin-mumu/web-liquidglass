<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useAttrs, useId, watch, type CSSProperties } from "vue";

import { useControllable } from "../composables";
import { cx } from "../internal/cx";
import type { ComboboxItem } from "../internal/combobox";
import { quiet, unseen } from "../internal/lens";
import MenuSurface from "../internal/MenuSurface.vue";
import { kindOf, rehearsing } from "../internal/refraction";
import { createSpring, type Spring } from "../internal/spring";
import Input from "./Input.vue";

defineOptions({ inheritAttrs: false });

/**
 * A field of glass that lists what matches as it's typed in, to choose one
 * of: the list is a card of glass under the field, or over it where there's
 * more room.
 */
const props = withDefaults(
  defineProps<{
    items: ComboboxItem[];
    /** The chosen item's value, or null with none chosen, when controlled. */
    value?: string | null;
    /** The value it starts with, when uncontrolled. */
    defaultValue?: string | null;
    /** What's typed in the field, when controlled. */
    inputValue?: string;
    /** Whether an item is listed for what's typed. Defaults to its label holding it, in either case. */
    filter?: (item: ComboboxItem, text: string) => boolean;
    /** Its field's height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
    size?: "sm" | "md" | "lg";
    /** What the list says when nothing matches. */
    empty?: string;
    /** Shown before the text, such as a magnifying glass. */
    icon?: unknown;
    disabled?: boolean;
    name?: string;
  }>(),
  { defaultValue: null, empty: "No results" },
);
const emit = defineEmits<{
  "update:value": [value: string | null];
  valueChange: [value: string | null];
  "update:inputValue": [text: string];
  inputValueChange: [text: string];
}>();

type Phase = "closed" | "ahead" | "open" | "leaving";

const GAP = 6;
const STEPS = 12;
/** The size the list starts out of the field at, of its own. */
const START = 0.5;
/** How far open the list is by the time its glass has faded in whole. */
const FADE = 0.5;
/** The spring the list opens and closes on, its stiffness and damping: quick, and straight to rest. */
const SPRING = [1296, 72] as const;
/** How fast the list is thrown out of the field, in openings a second: moving from its first frame. */
const THROW = 8;
/** How far back towards the field the list goes as it closes, of an opening: it's faded out by there. */
const GIVE = 0.2;
const labelOf = (item: ComboboxItem) => item.label ?? item.value;
const holds = (item: ComboboxItem, text: string) => labelOf(item).toLowerCase().includes(text.trim().toLowerCase());

const attrs = useAttrs();
const id = useId();
const root = ref<HTMLDivElement | null>(null);
const field = ref<InstanceType<typeof Input> | null>(null);
const card = ref<HTMLDivElement | null>(null);
const surface = ref<InstanceType<typeof MenuSurface> | null>(null);
const list = ref<HTMLDivElement | null>(null);
const plate = ref<HTMLSpanElement | null>(null);
const lit = ref(false);
let spring: Spring | null = null;
let placeRef: (() => void) | null = null;
let frame = 0;

const [value, setValue] = useControllable<string | null>(
  () => props.value ?? undefined,
  props.defaultValue,
  (next) => {
    emit("update:value", next);
    emit("valueChange", next);
  },
);
const chosen = computed(() => props.items.find((item) => item.value === value.value));
const [text, setText] = useControllable<string>(
  () => props.inputValue,
  chosen.value ? labelOf(chosen.value) : "",
  (next) => {
    emit("update:inputValue", next);
    emit("inputValueChange", next);
  },
);

const phase = ref<Phase>("closed");
// The list is whole until something's typed: opened on a choice, it shows what else there is.
const typed = ref(false);
const active = ref<string | null>(null);
const open = computed(() => phase.value === "open");
const mounted = computed(() => phase.value !== "closed");
const ahead = computed(() => phase.value === "ahead");
// Where the card is first laid out: under the field, as it's placed once
// it's there (below), for its glass to find what's behind it from the start.
const laid = ref<CSSProperties | undefined>(undefined);

const listed = computed(() => (typed.value && text.value.trim() ? props.items.filter((item) => (props.filter ?? holds)(item, text.value)) : props.items));
const reachable = computed(() => listed.value.filter((item) => !item.disabled));
const activeItem = computed(() => (open.value ? reachable.value.find((item) => item.value === active.value) : undefined));
const optionId = (item: ComboboxItem) => `${id}-option-${props.items.indexOf(item)}`;
const activeId = computed(() => (activeItem.value ? optionId(activeItem.value) : undefined));
const theme = computed(() => root.value?.closest("[data-theme]")?.getAttribute("data-theme") ?? undefined);
const portal = computed(() => root.value?.closest("dialog") ?? document.body);

const rootAttrs = computed(() => ({ class: attrs.class as string | undefined, style: attrs.style as string | undefined }));
const fieldAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs;
  return rest;
});

// Chosen from outside, the field reads as the choice: as it does once the
// choice's item arrives, where the items are fetched after the value is set.
const label = computed(() => (chosen.value ? labelOf(chosen.value) : null));
watch([value, label], ([now, read], [was, before]) => {
  if (now === was && read === before) return;
  if (!open.value && text.value !== (read ?? "")) setText(read ?? "");
});

const show = (at: string | null = chosen.value && !chosen.value.disabled ? chosen.value.value : null) => {
  typed.value = false;
  active.value = at;
  phase.value = "open";
};

// Left without a choice made, the field goes back to the one it had: emptied, it has none.
const leave = () => {
  if (phase.value === "open") phase.value = "leaving";
  typed.value = false;
  if (text.value.trim() === "") {
    if (value.value !== null) setValue(null);
    if (text.value !== "") setText("");
  } else if (text.value !== (label.value ?? "")) {
    setText(label.value ?? "");
  }
};

const choose = (item: ComboboxItem) => {
  if (item.value !== value.value) setValue(item.value);
  if (text.value !== labelOf(item)) setText(labelOf(item));
  typed.value = false;
  phase.value = "leaving";
};

const onTyped = (next: string) => {
  setText(next);
  typed.value = true;
  const matches = next.trim() ? props.items.filter((item) => (props.filter ?? holds)(item, next)) : props.items;
  active.value = next.trim() ? (matches.find((item) => !item.disabled)?.value ?? null) : null;
  phase.value = "open";
};

const key = (event: KeyboardEvent) => {
  // A key pressed while text is being composed is the input method's: Enter there takes what's composed.
  if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const down = event.key === "ArrowDown";
    if (!open.value) {
      const all = props.items.filter((item) => !item.disabled);
      return show(chosen.value && !chosen.value.disabled ? chosen.value.value : ((down ? all[0] : all[all.length - 1])?.value ?? null));
    }
    if (!reachable.value.length) return;
    const index = reachable.value.findIndex((item) => item.value === active.value);
    const next = index < 0 ? (down ? 0 : reachable.value.length - 1) : (index + (down ? 1 : -1) + reachable.value.length) % reachable.value.length;
    active.value = reachable.value[next]!.value;
  } else if (event.key === "Enter") {
    if (!activeItem.value) return;
    event.preventDefault();
    choose(activeItem.value);
  } else if (event.key === "Escape") {
    if (!open.value) return;
    // The list's to close, not what the field is in.
    event.preventDefault();
    event.stopPropagation();
    leave();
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
    () => `combobox|${props.items.length}|${node.offsetWidth}|${kindOf(node)}`,
    node,
  );
  onUnmounted(stop);

  // A form's reset puts the field back to what it started as, and says so.
  const form = (field.value?.$el as HTMLElement | undefined)?.querySelector("input")?.form;
  if (form) {
    const reset = () =>
      // Once the form has reset it.
      setTimeout(() => {
        const item = props.items.find((item) => item.value === props.defaultValue);
        const read = item ? labelOf(item) : "";
        if (value.value !== props.defaultValue) setValue(props.defaultValue);
        setText(read);
        typed.value = false;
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
      panel.style.setProperty("--lg-combobox-room", `${Math.max(80, over ? above : below)}px`);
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
    // The list comes out of the field as one thing, as a Mac's results do
    // under its search field: the glass and what it lists at one scale, about
    // the field's side of it, thrown out and easing to rest, fading in over
    // the first of it. Closing, it fades where it is, drawn a little back.
    // The glass and what's on it fade apart: faded as one, the glass would
    // have only the card to bend.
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
  if (now === "open") (spring as Spring & { open(): void }).open();
  else if (now === "leaving") (spring as Spring & { close(): void }).close();
});

watch(
  () => listed.value.length,
  () => placeRef?.(),
  { flush: "post" },
);

// The lit option is a plate that slides from one to the next, as in a menu:
// the first lights up in place.
watch(
  [activeId, listed, mounted],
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
  <div ref="root" :class="cx('lg-combobox', rootAttrs.class)" :style="rootAttrs.style" :data-disabled="disabled ? '' : undefined">
    <Input
      ref="field"
      v-bind="fieldAttrs"
      class="lg-combobox-field"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="open ? `${id}-list` : undefined"
      aria-autocomplete="list"
      :aria-activedescendant="activeId"
      autocomplete="off"
      autocorrect="off"
      :spellcheck="false"
      :value="text"
      :size="size"
      :icon="icon"
      :disabled="disabled"
      @value-change="onTyped"
      @keydown="key"
      @click="(event: MouseEvent) => { if (!open && !event.defaultPrevented) show(); }"
      @blur="leave"
    />
    <button
      type="button"
      class="lg-combobox-toggle"
      tabindex="-1"
      aria-label="Show options"
      :aria-expanded="open"
      :disabled="disabled"
      @mousedown.prevent
      @click="open ? leave() : show()"
    >
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden>
        <path d="M4.5 6.5 8 10l3.5-3.5" />
      </svg>
    </button>
    <input v-if="name != null" type="hidden" :name="name" :value="value ?? ''" :disabled="disabled" />
    <Teleport v-if="mounted" :to="portal">
      <div
        ref="card"
        class="lg-combobox-card"
        :data-phase="phase"
        data-lg-extent=""
        :aria-hidden="ahead || undefined"
        :style="laid"
        :data-theme="theme"
        @mousedown.prevent
      >
        <MenuSurface ref="surface" />
        <div ref="list" :id="`${id}-list`" role="listbox" class="lg-combobox-list">
          <span ref="plate" class="lg-menu-plate" aria-hidden />
          <div
            v-for="item in listed"
            :id="optionId(item)"
            :key="item.value"
            role="option"
            :aria-selected="item.value === value"
            :aria-disabled="item.disabled || undefined"
            class="lg-combobox-option"
            :data-active="activeItem === item ? '' : undefined"
            @pointermove="!item.disabled && active !== item.value && (active = item.value)"
            @click="!item.disabled && choose(item)"
          >
            <span>{{ labelOf(item) }}</span>
            <svg
              v-if="item.value === value"
              viewBox="0 0 16 16"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden
            >
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
          </div>
          <div v-if="!listed.length" class="lg-combobox-empty">{{ empty }}</div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
