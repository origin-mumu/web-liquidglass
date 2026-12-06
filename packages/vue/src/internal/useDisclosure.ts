import { computed, reactive, ref, useId } from "vue";

import type { Disclosure } from "./sidebar-context";

export interface Collapses {
  /** Lets what's inside it be shown and hidden. */
  collapsible?: boolean;
  /** Whether what's inside it shows to start with, when uncontrolled. */
  defaultOpen?: boolean;
  /** Whether what's inside it shows, when controlled. */
  open?: boolean;
}

/** A group's or a row's shown-and-hidden state, with the ids that name it. */
export function useDisclosure(read: () => Collapses, onChange?: (open: boolean) => void): Disclosure {
  const id = useId();
  const own = ref(read().defaultOpen ?? true);
  const collapsible = computed(() => !!read().collapsible);
  const open = computed(() => read().open ?? own.value);
  return reactive({
    get collapsible() {
      return collapsible.value;
    },
    get open() {
      return open.value || !collapsible.value;
    },
    toggle(to?: boolean) {
      const next = to ?? !open.value;
      if (!collapsible.value || next === open.value) return;
      if (read().open === undefined) own.value = next;
      onChange?.(next);
    },
    content: `${id}content`,
    label: `${id}label`,
  }) as Disclosure;
}
