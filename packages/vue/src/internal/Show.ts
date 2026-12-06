import { defineComponent, type PropType, type VNode } from "vue";

/**
 * Draws a node given as one, where a component's own parts are drawn by its
 * template: a toolbar's title, or a modal's body, handed over already made.
 */
export default defineComponent({
  name: "GlisseShow",
  props: { of: { type: Object as PropType<VNode>, required: true } },
  setup: (props) => () => props.of,
});
