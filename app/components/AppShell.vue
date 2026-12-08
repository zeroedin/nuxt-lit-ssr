<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

const navItems = [
  { href: '/products', label: 'Products' },
  { href: '/orders', label: 'Orders' },
  { href: '/users', label: 'Users' },
  { href: '/resources', label: 'Resources' },
  { href: '/settings', label: 'Settings' },
];

const route = useRoute();
const router = useRouter();
const isDark = ref(false);

function isActive(href: string) {
  return href === '/' ? route.path === '/' : route.path.startsWith(href);
}

// Tracks the current color scheme so components like rh-announcement can
// receive the correct color-palette prop. Reads from localStorage
// (rhdsColorScheme, set by rh-scheme-toggle) and falls back to the system
// prefers-color-scheme media query.
function checkDark() {
  const scheme = localStorage.getItem('rhdsColorScheme');
  if (scheme === 'dark') {
    isDark.value = true;
    return;
  }
  if (scheme === 'light') {
    isDark.value = false;
    return;
  }
  isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches;
}

let mediaQuery: MediaQueryList | undefined;
let schemeObserver: MutationObserver | undefined;

// Route same-origin clicks on anchors rendered inside a shadow root (e.g. an
// rh-cta's <a href>) through the Vue router instead of doing a full page load.
function onDocumentClick(event: MouseEvent) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
    return;
  }
  const path = event.composedPath();
  const anchor = path.find((el): el is HTMLAnchorElement => el instanceof HTMLAnchorElement);
  if (!anchor) return;
  if (!path.some((el) => el instanceof ShadowRoot)) return;
  const url = new URL(anchor.href, window.location.origin);
  if (url.origin !== window.location.origin) return;
  if (anchor.target && anchor.target !== '_self') return;
  event.preventDefault();
  router.push(url.pathname + url.search + url.hash);
}

// Force rh-navigation-primary into the correct responsive state on mount.
// Vue's hydration lifecycle doesn't follow the same sequence as a standard
// custom element upgrade, so the component's internal responsive state never
// gets set correctly despite the element already having its final dimensions
// via SSR. Mirrors the workaround from the Next.js app.
// See: https://github.com/RedHat-UX/red-hat-design-system/issues/2442
async function syncNavigation() {
  const el = document.querySelector('rh-navigation-primary') as
    | (HTMLElement & {
        compact?: boolean;
        linksCompact?: boolean;
        _hamburgerOpen?: boolean;
        _linksMenuOpen?: boolean;
        updateComplete?: Promise<boolean>;
        requestUpdate?: () => void;
      })
    | null;
  if (!el) return;

  el.requestUpdate?.();
  await el.updateComplete;

  const isCompact = el.offsetWidth < 1200;
  const isLinksCompact = el.offsetWidth < 1440;
  el.compact = isCompact;
  el.linksCompact = isLinksCompact;
  if (!isCompact) el._hamburgerOpen = true;
  if (!isLinksCompact) el._linksMenuOpen = true;
  el.requestUpdate?.();
  await el.updateComplete;

  el.shadowRoot?.querySelector('#container')?.classList.toggle('compact', isCompact);
  el.shadowRoot?.querySelector('#container')?.classList.remove('dehydrated');
  if (!isCompact) el.shadowRoot?.querySelector('#hamburger')?.setAttribute('open', '');
  if (!isLinksCompact) el.shadowRoot?.querySelector('#links-menu')?.setAttribute('open', '');
}

onMounted(async () => {
  checkDark();
  mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', checkDark);

  // rh-scheme-toggle's internal change event does not compose across its
  // shadow boundary, so observe the reflected `scheme` attribute instead.
  const toggle = document.querySelector('rh-scheme-toggle');
  if (toggle) {
    schemeObserver = new MutationObserver(checkDark);
    schemeObserver.observe(toggle, { attributes: true, attributeFilter: ['scheme'] });
  }

  document.addEventListener('click', onDocumentClick);

  await nextTick();
  await syncNavigation();
});

onBeforeUnmount(() => {
  mediaQuery?.removeEventListener('change', checkDark);
  schemeObserver?.disconnect();
  document.removeEventListener('click', onDocumentClick);
});
</script>

<template>
  <rh-skip-link href="#main-content">Skip to main content</rh-skip-link>

  <rh-announcement dismissable :color-palette="isDark ? 'darker' : 'lighter'">
    Welcome to <strong>Product Hub</strong> — a Nuxt + Red Hat Design System demo
    showcasing Lit SSR with all RHDS components.
  </rh-announcement>

  <rh-navigation-primary site-name="Product Hub" site-href="/">
    <rh-navigation-primary-item v-for="item in navItems" :key="item.href">
      <NuxtLink :to="item.href" :aria-current="isActive(item.href) ? 'page' : undefined">
        {{ item.label }}
      </NuxtLink>
    </rh-navigation-primary-item>
    <div
      slot="dropdowns"
      style="display: flex; align-items: center; justify-content: center; height: 100%"
    >
      <rh-scheme-toggle />
    </div>
  </rh-navigation-primary>

  <main id="main-content">
    <slot />
  </main>

  <rh-back-to-top href="#main-content" />

  <ClientOnly>
    <AppFooter />
  </ClientOnly>
</template>
