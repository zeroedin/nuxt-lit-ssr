// Server-only bootstrap for the Red Hat Design System's Lit SSR.
//
// nuxt-ssr-lit renders elements with @lit-labs/ssr's LitElementRenderer, which
// needs the DOM shim installed and every RHDS element registered in the
// server's `customElements` registry before the first render.
//
// These are dynamic imports inside the plugin body (not static imports) for two
// reasons:
//  1. Ordering: the shim must evaluate before any RHDS element module, whose
//     controllers read `document` at module-evaluation time.
//  2. Timing: `document` must not exist while Vue Router and Nuxt evaluate
//     their server modules, or they take browser code paths.
// Nuxt awaits plugins before rendering, so both have run before the first page.
export default defineNuxtPlugin(async () => {
  await import('@patternfly/pfe-core/ssr-shims.js');

  // pfe-core opts in to `connectedCallback()` during SSR through the deprecated
  // `globalThis.litSsrCallConnectedCallback` flag, which makes Lit log a
  // warning for every element. Express the same opt-in through the supported
  // `renderOptions` API instead and clear the flag.
  const { LitElementRenderer } = await import('@lit-labs/ssr/lib/lit-element-renderer.js');
  LitElementRenderer.renderOptions.push(() => ({ connectedCallback: true }));
  (globalThis as Record<string, unknown>).litSsrCallConnectedCallback = false;

  const { RHDS_ELEMENTS_REGISTERED } = await import('~/lib/rhds/elements');

  if (import.meta.dev) {
    console.log('[rhds] SSR elements registered:', RHDS_ELEMENTS_REGISTERED);
  }
});
