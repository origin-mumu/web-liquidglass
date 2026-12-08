import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ForwardRefExoticComponent,
  type JSX,
  type KeyboardEvent,
  type RefAttributes,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

import { useControllable } from "./internal/controllable";
import { cx } from "./internal/cx";
import { useLayout } from "./internal/layout";
import { quiet, unseen } from "./internal/lens";
import { kindOf, rehearsing, useRefraction } from "./internal/refraction";
import { createSpring, type Spring } from "./internal/spring";

export interface SelectItem {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange" | "children" | "type"> {
  items: SelectItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  style?: CSSProperties;
  /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
  size?: "sm" | "md" | "lg";
}

type Phase = "closed" | "ahead" | "open" | "leaving";

interface Motion extends Spring {
  open(): void;
  close(): void;
}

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

// The list's glass, there only while the list is: it bends what's behind it
// as a menu's card does (see menu.tsx).
function Surface({ at }: { at: RefObject<HTMLSpanElement | null> }): JSX.Element {
  useRefraction(at);
  return <span ref={at} className="lg-glass lg-menu-surface" aria-hidden />;
}

/**
 * A button of glass that shows one choice and pops up the rest, as a macOS
 * pop-up button: the list is a card of glass under the button, or over it
 * where there's more room. It submits as a select, through a hidden field of
 * its own, and the keys move through the list as they do in one.
 */
export const Select: ForwardRefExoticComponent<SelectProps & RefAttributes<HTMLButtonElement>> = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  SelectProps
>(function Select({ items, value: controlled, defaultValue, onValueChange, size, className, style, onKeyDown, onClick, onBlur, name, disabled, ...props }, forwardedRef) {
  const id = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLSpanElement>(null);
  const litRef = useRef(false);
  const springRef = useRef<Motion | null>(null);
  const placeRef = useRef<(() => void) | null>(null);
  useImperativeHandle(forwardedRef, () => buttonRef.current!);
  useRefraction(rootRef);

  const initial = defaultValue ?? items[0]?.value ?? "";
  const [value, setValue] = useControllable(controlled, initial, onValueChange);
  const chosen = items.find((item) => item.value === value);
  const [phase, setPhase] = useState<Phase>("closed");
  const [active, setActive] = useState<string | null>(null);
  const open = phase === "open";
  const mounted = phase !== "closed";
  const ahead = phase === "ahead";
  // Where the card is first laid out: under the button, as it's placed once
  // it's there (below), for its glass to find what's behind it from the start.
  const laid = useRef<CSSProperties | undefined>(undefined);
  if (!mounted) laid.current = undefined;
  else if (!laid.current) {
    const field = rootRef.current?.getBoundingClientRect();
    laid.current = field && { left: field.left, top: field.bottom + GAP, width: field.width };
  }
  const reachable = items.filter((item) => !item.disabled);
  const activeItem = open ? reachable.find((item) => item.value === active) : undefined;
  const optionId = (item: SelectItem) => `${id}-option-${items.indexOf(item)}`;
  const activeId = activeItem ? optionId(activeItem) : undefined;

  // A form's reset puts the field back to what it started as, and says so.
  const latest = useRef({ value, initial, setValue });
  latest.current = { value, initial, setValue };
  useEffect(() => {
    const button = buttonRef.current!;
    const form = button.closest("form");
    if (!form) return;
    const reset = () =>
      // Once the form has reset it.
      setTimeout(() => {
        const { value, initial, setValue } = latest.current;
        if (value !== initial) setValue(initial);
        setPhase((now) => (now === "open" ? "leaving" : now));
      });
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, []);

  // Drawn once while the page is idle, so that its first opening isn't held
  // up (see menu.tsx): by what a browser readies to draw the list, and by its
  // glass's lens, which is drawn for it then.
  const drawn = useRef<((drew?: boolean) => void) | null>(null);
  const phaseNow = useRef(phase);
  useEffect(() => {
    phaseNow.current = phase;
    if (ahead) return;
    drawn.current?.(true);
    drawn.current = null;
  });
  useEffect(
    () =>
      rehearsing(
        (done) => {
          if (quiet() || phaseNow.current !== "closed" || unseen(rootRef.current!)) return done();
          drawn.current = done;
          setPhase("ahead");
        },
        () => setPhase((now) => (now === "ahead" ? "closed" : now)),
        () => `select|${latest.current.value}|${items.length}|${rootRef.current!.offsetWidth}|${kindOf(rootRef.current!)}`,
        rootRef.current,
      ),
    [],
  );

  // The list opens on the choice, marked, or on the first row there is.
  const show = (at: string | null = chosen && !chosen.disabled ? chosen.value : (reachable[0]?.value ?? null)) => {
    setActive(at);
    setPhase("open");
  };

  const leave = () => setPhase((now) => (now === "open" ? "leaving" : now));

  const choose = (item: SelectItem) => {
    if (item.value !== value) setValue(item.value);
    setPhase("leaving");
    buttonRef.current?.focus();
  };

  const key = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const down = event.key === "ArrowDown";
    if (down || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) return show(chosen && !chosen.disabled ? chosen.value : ((down ? reachable[0] : reachable[reachable.length - 1])?.value ?? null));
      if (!reachable.length) return;
      const index = reachable.findIndex((item) => item.value === active);
      const next = index < 0 ? (down ? 0 : reachable.length - 1) : (index + (down ? 1 : -1) + reachable.length) % reachable.length;
      setActive(reachable[next]!.value);
    } else if (event.key === "Home" || event.key === "End") {
      if (!open) return;
      event.preventDefault();
      const end = reachable[event.key === "End" ? reachable.length - 1 : 0];
      if (end) setActive(end.value);
    } else if (event.key === "Enter" || event.key === " ") {
      // The keyboard's press, which a button would take as a click: it's the
      // list's here, to open on or to choose with.
      event.preventDefault();
      if (!open) return show();
      if (activeItem) choose(activeItem);
    } else if (event.key === "Escape") {
      if (!open) return;
      // The list's to close, not what the button is in.
      event.preventDefault();
      event.stopPropagation();
      leave();
    } else if (event.key === "Tab") {
      if (open) leave();
    }
  };

  useEffect(() => {
    if (!mounted) return;
    const root = rootRef.current!;
    const card = cardRef.current!;
    // Over everything, a dialog's card as well, which would cut it off.
    if (typeof card.showPopover === "function" && !card.hasAttribute("popover")) {
      card.setAttribute("popover", "manual");
      try {
        card.showPopover();
      } catch {
        // Left where it is: without this, it would be hidden as a popover that isn't shown.
        card.removeAttribute("popover");
      }
    }
    let over: boolean | null = null;
    // On a phone less than the window can be seen: the keyboard covers its foot, and zoomed in or panned it's a
    // part of it. The list opens in what's left, or it's cut off by what covers the rest.
    const view = window.visualViewport;
    const place = () => {
      const field = root.getBoundingClientRect();
      // Where a fixed thing is put and where a thing is found aren't always measured from the same place. On iOS
      // with the keyboard up, what's fixed is put from the top of the whole window, and what's on the page is found
      // from the top of the part of it that's seen. The card is fixed, so it says how far apart the two are.
      const set = getComputedStyle(card);
      const found = card.getBoundingClientRect();
      const [dx, dy] = [found.left - parseFloat(set.left), found.top - parseFloat(set.top)].map((by) => (Number.isFinite(by) ? by : 0)) as [number, number];
      const [top, bottom] = view ? [view.offsetTop + dy, view.offsetTop + dy + view.height] : [0, innerHeight];
      const below = bottom - field.bottom - GAP - 8;
      const above = field.top - top - GAP - 8;
      // On the side it opened on, whatever it comes to hold.
      over ??= card.offsetHeight > below && above > below;
      card.dataset.side = over ? "top" : "bottom";
      card.style.left = `${field.left - dx}px`;
      card.style.width = `${field.width}px`;
      card.style.top = over ? "auto" : `${field.bottom + GAP - dy}px`;
      // From the foot of what it's laid out in, which is the window whatever is seen of it (and is without a scrollbar's depth).
      card.style.bottom = over ? `${(document.documentElement.clientHeight || innerHeight) - field.top + GAP + dy}px` : "auto";
      card.style.setProperty("--lg-select-room", `${Math.max(80, over ? above : below)}px`);
    };
    // As much of the window comes or goes at once when a keyboard does: the list takes its side again.
    const fit = () => {
      over = null;
      place();
    };
    place();
    placeRef.current = place;
    addEventListener("scroll", place, true);
    addEventListener("resize", place);
    view?.addEventListener("resize", fit);
    view?.addEventListener("scroll", place);

    const surface = surfaceRef.current!;
    const list = listRef.current!;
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
    const shape = createSpring(0, ...SPRING, (value) => {
      at = value;
      const t = clamp(value);
      const settled = value === 1;
      const fade = gone === null ? 1 : clamp((value - gone) / GIVE);
      const scale = settled ? "" : `scale(${START + (1 - START) * t})`;
      surface.style.transform = scale;
      list.style.transform = scale;
      surface.style.opacity = String(clamp(t / FADE) * fade);
      list.style.opacity = String(clamp((t - 0.2) / 0.6) * fade * fade);
      list.style.filter = t === 1 ? "" : `blur(${4 * (1 - t)}px)`;
      if (card.dataset.phase === "leaving" && fade < 0.03) setPhase((now) => (now === "leaving" ? "closed" : now));
    });
    const spring: Motion = {
      ...shape,
      // Opened again as it closes, it fades back in the way it was fading out.
      open: () => shape.set(1, false, at < 0.05 ? THROW : undefined),
      close() {
        gone = at - GIVE;
        shape.set(gone);
      },
    };
    springRef.current = spring;
    spring.paint();
    let frame = 0;
    if (ahead) {
      // A step further open each frame, however long the frame takes, so every stage is drawn; then gone.
      let step = 0;
      frame = requestAnimationFrame(function next() {
        if (step === STEPS) return setPhase((now) => (now === "ahead" ? "closed" : now));
        spring.set(++step / STEPS, true);
        frame = requestAnimationFrame(next);
      });
    } else spring.open();
    card.inert = ahead;
    return () => {
      cancelAnimationFrame(frame);
      spring.stop();
      springRef.current = null;
      placeRef.current = null;
      removeEventListener("scroll", place, true);
      removeEventListener("resize", place);
      view?.removeEventListener("resize", fit);
      view?.removeEventListener("scroll", place);
    };
  }, [mounted, ahead]);

  useEffect(() => {
    const spring = springRef.current;
    if (!spring) return;
    if (phase === "open") spring.open();
    else if (phase === "leaving") spring.close();
  }, [phase]);

  useEffect(() => placeRef.current?.(), [items.length]);

  // The lit row is a plate that slides from one to the next, as in a menu:
  // the first lights up in place.
  useLayout(() => {
    const plate = plateRef.current;
    const row = plate && activeId ? document.getElementById(activeId) : null;
    if (!plate || !row) {
      if (plate) plate.style.opacity = "0";
      litRef.current = false;
      return;
    }
    const first = !litRef.current;
    litRef.current = true;
    plate.style.height = `${row.offsetHeight}px`;
    if (first) plate.style.transition = "none";
    plate.style.transform = `translateY(${row.offsetTop}px)`;
    plate.style.opacity = "1";
    if (first) {
      void plate.offsetWidth;
      plate.style.transition = "";
    }
  }, [activeId, items, mounted]);
  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
  }, [activeId]);

  const label = chosen ? chosen.label : "";
  const theme = rootRef.current?.closest("[data-theme]")?.getAttribute("data-theme") ?? undefined;

  return (
    <span ref={rootRef} className={cx("lg-glass lg-select", className)} style={style} data-disabled={disabled ? "" : undefined} data-open={open ? "" : undefined} data-size={size}>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={activeId}
        disabled={disabled}
        {...props}
        className="lg-select-trigger"
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          if (open) leave();
          else show();
        }}
        onKeyDown={key}
        onBlur={(event) => {
          onBlur?.(event);
          leave();
        }}
      >
        {/* Every label in the one cell, as a Mac's pop-up button is as wide as
            its widest item: only what's chosen is seen, and choosing a shorter
            one doesn't pull the button in. The others are drawn by their
            pseudo-element, so the button still says just what it shows. */}
        <span className="lg-select-values">
          <span className="lg-select-value">{label}</span>
          {items.map((item) => (
            <span key={item.value} className="lg-select-ghost" data-label={item.label} aria-hidden />
          ))}
        </span>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m5 6.5 3-3 3 3M5 9.5l3 3 3-3" />
        </svg>
      </button>
      {name != null && <input type="hidden" name={name} value={value} disabled={disabled} />}
      {mounted &&
        // Out of whatever glass the button is in, which is all its own glass
        // would see behind it, though within a dialog that holds the page:
        // outside it, it couldn't be pressed.
        createPortal(
        <div
          ref={cardRef}
          className="lg-select-card"
          data-phase={phase}
          data-lg-extent=""
          aria-hidden={ahead || undefined}
          style={laid.current}
          data-theme={theme}
          onMouseDown={(event) => event.preventDefault()}
        >
          <Surface at={surfaceRef} />
          <div
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            aria-label={props["aria-label"]}
            aria-labelledby={props["aria-labelledby"]}
            className="lg-select-list"
          >
            <span ref={plateRef} className="lg-menu-plate" aria-hidden />
            {items.map((item) => (
              <div
                key={item.value}
                id={optionId(item)}
                role="option"
                aria-selected={item.value === value}
                aria-disabled={item.disabled || undefined}
                className="lg-select-option"
                data-active={activeItem === item ? "" : undefined}
                onPointerMove={() => !item.disabled && active !== item.value && setActive(item.value)}
                onClick={() => !item.disabled && choose(item)}
              >
                {/* What's chosen is on the button, as a Mac's pop-up button
                    has it: the list marks nothing, and leaves its rows' width
                    to what they say. */}
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>,
          rootRef.current?.closest("dialog") ?? document.body,
        )}
    </span>
  );
});
