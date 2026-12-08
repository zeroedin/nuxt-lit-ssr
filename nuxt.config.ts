import { fileURLToPath } from 'node:url';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  // nuxt-ssr-lit server-renders Lit custom elements with Declarative Shadow
  // DOM and hydrates them on the client. Its Vite plugin auto-wraps every
  // matching tag in Vue templates (e.g. `<rh-card>`) with the module's
  // `LitWrapper`, so pages can author plain `<rh-*>` markup.
  modules: [
    ['nuxt-ssr-lit', { litElementPrefix: ['rh-'] }],
  ],

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'Product Hub',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'description', content: 'Nuxt + RHDS Lit Elements Demo' },
      ],
    },
  },

  vite: {
    // `rh-icon` lazy-loads icons via a runtime bare specifier that Vite cannot
    // resolve; see app/plugins/rhds.client.ts for the glob-based override.

    build: {
      // Vite's default CSS minifier (Lightning CSS) downlevels `light-dark()`
      // into `--lightningcss-light/dark` variables resolved against
      // `prefers-color-scheme` at `:root`. That freezes the theme to the OS
      // preference and breaks rh-scheme-toggle, which applies the chosen
      // scheme via `color-scheme` on <body>. Target browsers that support
      // `light-dark()` natively so the function is preserved and resolved by
      // the browser per element, as in the Next.js build.
      cssTarget: ['chrome123', 'safari17.5', 'firefox120'],
    },

    ssr: {
      // Keep pfe-core external so Node resolves its conditional `exports` at
      // runtime. `@patternfly/pfe-core/ssr-shims.js` maps `node` to the real
      // DOM shim and `import`/`default` to a no-op; bundling it picks the
      // no-op.
      external: ['@patternfly/pfe-core'],
      // The server module graph must resolve package "exports" with the `node`
      // condition (the Nuxt/Vite equivalent of the Next config's
      // `resolve.conditionNames = ["node", ...]`).
      resolve: {
        conditions: ['node', 'module', 'development|production'],
      },
    },
  },

  // Lit ships browser and SSR entry points selected by package exports
  // conditions. Keep the Lit ecosystem external on the server so Node's
  // resolver picks the "node" condition and the SSR-safe entry points.
  nitro: {
    // Preserve the side-effect imports that register custom elements and
    // install the DOM shim. Nitro treats unlisted modules as side-effect-free
    // and drops pure side-effect imports.
    moduleSideEffects: [
      '@rhds/elements',
      '@patternfly/pfe-core',
      `${rootDir}app/lib/rhds/elements`,
    ],
    externals: {
      external: [
        '@lit-labs/ssr',
        '@lit-labs/ssr-dom-shim',
        '@patternfly/pfe-core',
        '@rhds/elements',
        '@rhds/icons',
        '@rhds/tokens',
        'lit',
        'lit-html',
        'lit-element',
      ],
    },
  },
})
