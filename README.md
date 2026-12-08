# nuxtjs-litssr

A demo app that server-side renders [Lit](https://lit.dev/) web components in [Nuxt](https://nuxt.com/) with [Declarative Shadow DOM](https://developer.chrome.com/docs/css-ui/declarative-shadow-dom). All UI components come from the [Red Hat Design System](https://ux.redhat.com/) (`@rhds/elements`).

This is the Vue/Nuxt counterpart to the sibling [`nextjs-litssr`](../nextjs-litssr) example and renders the same pages with the same components.

## Why `nuxt-ssr-lit`

React has an official Lit SSR integration (`@lit-labs/ssr-react`) that hooks `React.createElement` and emits declarative shadow DOM automatically. Vue/Nuxt has no such official package, so this project uses [`nuxt-ssr-lit`](https://github.com/prashantpalikhe/nuxt-ssr-lit), a maintained Nuxt module that:

- auto-wraps every `rh-*` tag in Vue templates (via a Vite plugin) with its `LitWrapper`,
- renders the wrapped element on the server with `@lit-labs/ssr`'s `LitElementRenderer` and a `<template shadowrootmode>` (declarative shadow DOM),
- marks the host with `defer-hydration` and hydrates it deliberately on the client instead of letting Lit re-render the server markup.

Authors write plain `<rh-card>`, `<rh-tag>`, … in Vue templates; the module handles the rest.

## Project structure

```
app/
  app.vue               # NuxtLoadingIndicator + AppShell + NuxtPage
  assets/css/main.css   # RHDS tokens + light-DOM shims + page layout
  components/           # AppShell, AppFooter, page sections, RawTemplate
  data/                 # Mock data and API helpers
  lib/
    types.ts
    rhds/elements.ts    # side-effect imports registering every RHDS element
  pages/                # Nuxt file-based routes
  plugins/
    rhds.server.ts      # installs the DOM shim, then registers elements
    rhds.client.ts      # hydration support, element registration, icon loader
patches/                # patch-package patch for @rhds/elements
nuxt.config.ts          # nuxt-ssr-lit module, SSR externals, conditions
```

### Routes

| Path | Description |
|---|---|
| `/` | Dashboard with stats cards |
| `/products` | Product catalog with detail view (`/products/[id]`) |
| `/orders` | Orders table |
| `/users` | User list |
| `/resources` | Resources with subnav (podcast, video) |
| `/settings` | Settings panel |

## Getting started

Requires Node.js 24 (`nuxt-ssr-lit` declares `node >= 24`).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Building for production

```bash
npm run build
npm run preview
```

## How SSR and hydration are wired

### Server: install the DOM shim, then register elements

`app/plugins/rhds.server.ts` dynamically imports, in order:

1. `@patternfly/pfe-core/ssr-shims.js` — installs `document`, `window`, `customElements`, `ErrorEvent`, observers, and `document.createElement` on Node, and sets `globalThis.litSsrCallConnectedCallback = true` (opting the renderer into `connectedCallback()`, like `@lit-labs/ssr-react`).
2. `~/lib/rhds/elements` — registers every RHDS element in the shim's registry, which `LitElementRenderer` reads.

Two ordering constraints drive this design:

- The shim must evaluate **before** any RHDS module. Controllers such as `ComboboxController` read `document` at module-evaluation time, and `rh-icon` imports its SSR icon registry at the top level.
- The shim must evaluate **after** Vue Router/Nuxt server modules. Installing `document` early makes Vue Router's `isBrowser` detection true, and it then references the browser-only `history` global (`history is not defined`). Dynamic imports inside a Nuxt plugin run after module evaluation but before rendering.

### One copy of `@patternfly/pfe-core`

`@rhds/elements` depends on `@patternfly/pfe-core@^6`. Pinning a different major at the top level makes npm install a second copy under `@rhds/elements/node_modules`. Each copy's SSR shim calls `installWindowOnGlobal()`, which creates a **fresh** `CustomElementRegistry` — wiping every registration made against the previous registry. Keep the versions aligned; `npm ls @patternfly/pfe-core` should show one deduped version.

### Server module resolution

`nuxt.config.ts` sets `vite.ssr.external: ['@patternfly/pfe-core']` and `vite.ssr.resolve.conditions` including `node`, so the server build resolves conditional `exports` correctly (this is the Nuxt/Vite equivalent of the Next example's `resolve.conditionNames = ["node", …]`). In particular, `@patternfly/pfe-core/ssr-shims.js` maps to the real shim only under the `node` condition; bundling with the browser condition silently loads a no-op.

Nitro treats unlisted modules as side-effect-free, so the packages whose imports register elements are listed in `nitro.moduleSideEffects`.

### Client: hydration support before element definitions

`app/plugins/rhds.client.ts`:

1. Imports `@lit-labs/ssr-client/lit-element-hydrate-support.js` before any element module. It teaches `LitElement` to adopt the declarative shadow root instead of creating a new one, and to honour `defer-hydration`.
2. Imports the RHDS elements.
3. Replaces `RhIcon.resolve`.

The module's client wrapper removes `defer-hydration` from each server-rendered element on mount in child-first order (`nuxt-ssr-lit`'s `hydrateServerRenderedElement`), so each element hydrates against the markup the server produced.

### Icons

`rh-icon` lazy-loads icons with a runtime bare specifier:

```js
import(`@rhds/icons/${set}/${icon}.js`)
```

Webpack resolves this in the Next example; Vite and browsers do not. The client plugin replaces `RhIcon.resolve` with a lookup over `import.meta.glob('../../node_modules/@rhds/icons/{standard,social,ui,microns}/*.js')`, which Vite emits as lazy chunks. The replacement must clone `mod.default` exactly like the upstream resolver does.

### Patches

`patch-package` applies the patches in `patches/` on `postinstall`.

**`patches/@rhds+elements+4.2.2.patch`** fixes two `rh-progress-stepper` bugs that only surface when `connectedCallback` runs during SSR (which `pfe-core` opts into):

- **`rh-progress-step`: missing icon on server render.** `connectedCallback` sets `role` but never calls `computeIcon()`; the reactive update that would compute it does not run during SSR. The patch calls `computeIcon()`.
- **`rh-progress-stepper`: empty string as a CSS class.** `currentState` initialises to `''` and is passed into `classMap`, adding an empty class. The patch initialises it to `undefined` and only includes it when truthy.

**`patches/nuxt-ssr-lit+2.0.0.patch`** passes an element's static light DOM text to the SSR element instance before `connectedCallback()`.

This matters for elements that read their light DOM while connecting. `rh-readtime` snapshots its text content and uses `%t` as the minutes placeholder. The SSR DOM shim element has no light DOM and no `textContent`, so the server rendered `6` while the client value was `6 min read`. Lit's hydration then *binds* the client value to the server text part **without rewriting the text node**, and later renders see no change — so `6 min read` never appeared. (The Next example avoids this because React's mount/hydration timing causes a fresh client render.) Passing the static text to the renderer before connecting makes the server output `6 min read`, so hydration matches with no client-only workaround.

### Client-only sections

The Red Hat footer and the audio player page are rendered client-only (`<ClientOnly>`), mirroring the Next example's `dynamic(..., { ssr: false })`. The footer's `rh-site-status` makes a network request, and the audio player is not meaningful without the browser media APIs.

## Differences from the Next.js example

- **Authoring:** RHDS markup is written directly in Vue templates; `nuxt-ssr-lit` auto-wraps `rh-*` tags. There is no per-element wrapper module.
- **Data loading:** pages use `useAsyncData`; the mock API is otherwise identical.
- **Loading UI:** Nuxt uses `NuxtLoadingIndicator` for route transitions instead of Next's per-route `loading.tsx` skeletons.
- **Icons:** resolved through a Vite `import.meta.glob` override instead of webpack's dynamic-import context.
- **No `@lit/react` wrappers:** Vue renders the custom elements directly; events such as `@change`/`@close` are native DOM listeners on the host.
