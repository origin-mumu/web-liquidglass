<script setup lang="ts">
import { computed, ref, useAttrs } from "vue";

import { useControllable, useRefraction } from "../composables";
import { cx } from "../internal/cx";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    value?: string;
    defaultValue?: string;
    /** Shown before the text, such as a person or envelope glyph. */
    icon?: unknown;
    /** Shown after the text, at the field's far end: the key that brings the caret to it, a unit, a button. */
    trailing?: unknown;
    /** Whether it has a button that clears it, once it has text. A search field does unless this is `false`. */
    clearable?: boolean;
    /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
    size?: "sm" | "md" | "lg";
    disabled?: boolean;
    type?: string;
  }>(),
  { defaultValue: "", clearable: undefined },
);
const emit = defineEmits<{ "update:value": [value: string]; valueChange: [value: string] }>();

const attrs = useAttrs();
const root = ref<HTMLDivElement | null>(null);
const input = ref<HTMLInputElement | null>(null);
const pressed = ref(false);

const [value, setValue] = useControllable<string>(
  () => props.value,
  props.defaultValue,
  (next) => {
    emit("update:value", next);
    emit("valueChange", next);
  },
);
useRefraction(root);

const rootAttrs = computed(() => ({ class: attrs.class as string | undefined, style: attrs.style as string | undefined }));
const inputAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs;
  return rest;
});
const clears = computed(() => (props.clearable ?? props.type === "search") && !!value.value && !props.disabled);

// Reached by the keyboard it shows a ring, as any control does. Pressed, the caret says enough.
const onFocus = (event: FocusEvent) => {
  if (event.target === input.value) root.value?.toggleAttribute("data-focus-ring", !pressed.value);
  pressed.value = false;
};
const onBlur = (event: FocusEvent) => {
  if (event.target === input.value) root.value?.removeAttribute("data-focus-ring");
  pressed.value = false;
};
// A press on the icon or the field's edge is a press on the field. Left to itself the press
// would take the focus straight back off the input.
const onMouseDown = (event: MouseEvent) => {
  const at = event.target as Element;
  if (at === input.value || at.closest("button")) return;
  event.preventDefault();
  input.value?.focus();
};
const clear = () => {
  setValue("");
  input.value?.focus();
};
</script>

<template>
  <div
    ref="root"
    class="lg-glass lg-input"
    :class="cx(rootAttrs.class)"
    :style="rootAttrs.style"
    :data-size="size"
    @pointerdown.capture="pressed = true"
    @focusin="onFocus"
    @focusout="onBlur"
    @mousedown="onMouseDown"
  >
    <span v-if="icon != null" class="lg-input-icon">
      <slot name="icon">
        <span v-if="typeof icon === 'string'" v-html="icon" />
        <component :is="icon" v-else />
      </slot>
    </span>
    <input
      ref="input"
      v-bind="inputAttrs"
      :value="value"
      :type="type"
      :disabled="disabled"
      @input="setValue(($event.target as HTMLInputElement).value)"
    />
    <span v-if="trailing != null && trailing !== false" class="lg-input-trailing">
      <slot name="trailing">
        <span v-if="typeof trailing === 'string'" v-html="trailing" />
        <component :is="trailing" v-else />
      </slot>
    </span>
    <button v-if="clears" type="button" class="lg-input-clear" aria-label="Clear" @pointerdown.prevent @click="clear">
      <svg viewBox="0 0 16 16" fill="currentColor" fill-rule="evenodd" aria-hidden>
        <path
          d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1ZM8.00 8.99 9.80 10.79 10.79 9.80 8.99 8.00 10.79 6.20 9.80 5.21 8.00 7.01 6.20 5.21 5.21 6.20 7.01 8.00 5.21 9.80 6.20 10.79Z"
        />
      </svg>
    </button>
  </div>
</template>
