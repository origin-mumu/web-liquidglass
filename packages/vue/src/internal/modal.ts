import { computed, onMounted, onUnmounted, ref, watch, type ComputedRef, type Ref } from "vue";

import { quiet, unseen } from "./lens";
import { rehearsing } from "./refraction";

// The page behind doesn't scroll while a sheet or dialog is open, however
// many are.
let locks = 0;
let unlock = (): void => {};
/** Stops the page scrolling until the function it returns is called. */
export function lock(): () => void {
  if (!locks++) {
    const root = document.documentElement;
    const body = document.body;
    const { overflow, paddingRight } = root.style;
    const gutter = window.innerWidth - root.clientWidth;
    const [left, top] = [window.scrollX, window.scrollY];
    root.style.overflow = "hidden";
    if (gutter > 0) root.style.paddingRight = `${parseFloat(getComputedStyle(root).paddingRight) + gutter}px`;
    // On a page whose body scrolls, a browser hands that scrolling up to the
    // window, and takes it back once the root has an overflow of its own:
    // the page would jump to its top. The body is put where the window was,
    // and the window back there after.
    const jumped = window.scrollX !== left || window.scrollY !== top;
    if (jumped) {
      body.scrollLeft = left;
      body.scrollTop = top;
    }
    unlock = () => {
      root.style.overflow = overflow;
      root.style.paddingRight = paddingRight;
      if (jumped) window.scrollTo({ left, top, behavior: "instant" });
    };
  }
  return () => {
    if (!--locks) unlock();
  };
}

/** How many frames a first opening takes when it's drawn ahead. */
export const AHEAD = 20;

/** Shows a closed dialog where it can't be seen or reached, until the function it returns is called. */
export function hide(root: HTMLDialogElement): () => void {
  root.dataset.ahead = "";
  root.inert = true;
  root.setAttribute("aria-hidden", "true");
  return () => {
    delete root.dataset.ahead;
    root.inert = false;
    root.removeAttribute("aria-hidden");
  };
}

export interface Ahead {
  /** Whether it's only being drawn ahead of its first opening. */
  ahead: ComputedRef<boolean>;
  /** Called once what's drawn ahead has been drawn. */
  drawn: () => void;
}

/**
 * A sheet's or dialog's first opening is drawn ahead, as a first lift is (see
 * segments.ts): while the page is idle its glass comes into view once, empty
 * and where it can't be seen or reached, so a browser has what it takes to
 * draw it before it's asked for.
 */
export function useAhead(dialog: Ref<HTMLDialogElement | null>, shown: Ref<boolean>, name: string): Ahead {
  const drawing = ref(false);
  let done: ((drew?: boolean) => void) | null = null;
  let stop: (() => void) | null = null;

  const drawn = () => {
    drawing.value = false;
    done?.(true);
    done = null;
  };

  onMounted(() => {
    const root = dialog.value;
    const parent = root?.parentElement;
    if (!root || !parent) return;
    stop = rehearsing(
      (finish) => {
        if (quiet() || shown.value || unseen(parent)) return finish();
        done = finish;
        drawing.value = true;
      },
      () => {
        done = null;
        drawing.value = false;
      },
      () => `${name}|${dialog.value!.className}|${dialog.value!.closest<HTMLElement>("[data-theme]")?.dataset.theme ?? ""}`,
      parent,
    );
  });

  // Opened while it's being drawn ahead, the real one takes its place.
  watch(shown, (now) => {
    if (!now || !done) return;
    done();
    done = null;
    drawing.value = false;
  });

  onUnmounted(() => {
    stop?.();
    stop = null;
    done = null;
  });

  return { ahead: computed(() => drawing.value && !shown.value), drawn };
}
