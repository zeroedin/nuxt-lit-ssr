<script lang="ts">
import { defineComponent, h } from 'vue';

/**
 * Renders a literal `<template>` element with raw inner HTML.
 *
 * Vue compiles `<template>` in an SFC as a fragment, so a component is the only
 * way to emit an actual template element. `rh-video-embed` expects one in its
 * light DOM and clones its content when the user plays the video.
 */
export default defineComponent({
  name: 'RawTemplate',
  props: {
    html: { type: String, required: true },
  },
  setup(props) {
    return () => h('template', { innerHTML: props.html });
  },
});
</script>
