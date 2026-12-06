import type { InjectionKey, Ref } from "vue";

export interface ModalWithin {
  /** The id its title takes, which names the modal. */
  title: string;
  /** What scrolls in it. */
  body: Ref<HTMLDivElement | null>;
  /** Whether a bar lies over the top of what scrolls. */
  bar: boolean;
  close(): void;
}

export const MODAL: InjectionKey<ModalWithin> = Symbol("glisse-modal");

export function withinModal(part: string, modal: ModalWithin | null): ModalWithin {
  if (!modal) throw new Error(`${part} must be inside a Modal`);
  return modal;
}
