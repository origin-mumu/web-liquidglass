import { computed, inject } from "vue";

import { WITHIN } from "./sidebar-context";

/** A row's state: whether it's the open one, and what a press on it tells the sidebar. */
export function useRow(read: () => { isActive?: boolean; value?: string }, onClick?: (event: MouseEvent) => void) {
  const within = inject(WITHIN, null);
  const active = computed(() => read().isActive ?? (read().value !== undefined && read().value === within?.value));
  const row = computed(() => ({
    "data-lg-sidebar-row": "",
    "data-active": active.value ? "" : undefined,
    "aria-current": active.value ? "page" : undefined,
  }));
  const press = (event: MouseEvent) => {
    onClick?.(event);
    const value = read().value;
    if (value !== undefined && !event.defaultPrevented) within?.select(value);
  };
  return { active, row, press };
}
