import type { VNode } from "vue";

export interface ToolbarItem {
  /** Names the button: shown beside its icon, or read out in its place. */
  label: string;
  icon?: unknown;
  onSelect?: () => void;
  /** Makes it a link, which opens as any link does: in a new tab, copied, read out as one. */
  href?: string;
  /** Where the link opens, as an anchor's `target`. */
  target?: string;
  disabled?: boolean;
  /** Marks a button that's switched on, as a view that's showing. */
  pressed?: boolean;
}

/**
 * A group of buttons that share one piece of glass, anything else to sit in
 * the bar as it is (a title, a search field, a segmented control), or
 * `"spacer"`, which pushes what follows to the far end.
 */
export type ToolbarEntry = ToolbarItem[] | VNode | string | "spacer";
