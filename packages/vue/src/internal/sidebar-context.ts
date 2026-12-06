import { inject, type InjectionKey } from "vue";

/** How a sidebar gets out of the way: off the edge, down to its icons, or not at all. */
export type SidebarCollapsible = "offcanvas" | "icon" | "none";

export interface SidebarContextValue {
  /** `open` in a word, for styling. */
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Whether it's shown over the content, where there's no room beside it. */
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  /** Whether there's no room beside the content, and it lies over it instead. */
  isMobile: boolean;
  toggleSidebar: () => void;
}

export interface SidebarShared extends SidebarContextValue {
  /** The sidebar's id, for what shows and hides it to point at. */
  id: string;
}

export interface SidebarWithin {
  collapsible: SidebarCollapsible;
  /** Whether it's down to its icons. */
  icons: boolean;
  value: string | null;
  select: (value: string) => void;
  /** Where a trigger written inside it goes: over the panel, so that it stays when the panel leaves. */
  bar?: HTMLElement | null;
  /** Says that there is such a trigger, until what it returns is called. */
  claim?: () => () => void;
}

export interface Disclosure {
  collapsible: boolean;
  open: boolean;
  toggle: (open?: boolean) => void;
  /** Ids for what's shown and hidden, and for what names it. */
  content: string;
  label: string;
}

export const SIDEBAR: InjectionKey<SidebarShared> = Symbol("glisse-sidebar");
export const WITHIN: InjectionKey<SidebarWithin> = Symbol("glisse-sidebar-within");
export const GROUP: InjectionKey<Disclosure> = Symbol("glisse-sidebar-group");
export const ITEM: InjectionKey<Disclosure> = Symbol("glisse-sidebar-item");

/** The sidebar's state, and what changes it, anywhere under a `SidebarProvider`. */
export function useSidebar(): SidebarContextValue {
  const context = inject(SIDEBAR, null);
  if (!context) throw new Error("useSidebar must be used within a SidebarProvider.");
  return context;
}
