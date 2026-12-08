// Client-side bootstrap for Lit hydration.
//
// Everything lives inside the plugin body (dynamic imports, no top-level side
// effects): the bundler treats a module whose default export is the only used
// binding as side-effect-free and removes top-level statements.
//
// Order matters:
//  1. `@lit-labs/ssr-client/lit-element-hydrate-support.js` must be evaluated
//     before any Lit element module. It teaches LitElement to hydrate the
//     declarative shadow root that `nuxt-ssr-lit` emitted instead of creating a
//     fresh shadow root and re-rendering.
//  2. Then `rh-icon` (so its static `resolve` can be replaced) and the rest of
//     the RHDS elements.
export default defineNuxtPlugin(async () => {
  await import('@lit-labs/ssr-client/lit-element-hydrate-support.js');
  const { RhIcon } = await import('@rhds/elements/rh-icon/rh-icon.js');
  await import('~/lib/rhds/elements');

  // `rh-icon` lazy-loads icon modules with a runtime bare specifier:
  //   import(`@rhds/icons/${set}/${icon}.js`)
  // Browsers cannot resolve bare specifiers, so point the loader at Vite's glob
  // of the installed icon modules. They become lazily loaded chunks.
  const iconModules = import.meta.glob<{ default?: unknown }>(
    '../../node_modules/@rhds/icons/{standard,social,ui,microns}/*.js',
  );

  (RhIcon as unknown as {
    resolve: (set: string, icon: string) => Promise<unknown>;
  }).resolve = (set: string, icon: string) => {
    const load = iconModules[`../../node_modules/@rhds/icons/${set}/${icon}.js`];
    return load
      ? load().then((mod: { default: { cloneNode: (deep: boolean) => unknown } }) =>
          mod.default.cloneNode(true),
        )
      : Promise.reject(new Error(`Unknown icon: ${set}/${icon}`));
  };
});
