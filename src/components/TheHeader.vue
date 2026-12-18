<template>
  <header
    ref="headerEl"
    class="sticky top-0 z-40 border-b border-gray-200 bg-white/80 backdrop-blur dark:border-gray-800 dark:bg-gray-950/80"
  >
    <nav class="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-6" aria-label="Main navigation">
      <a href="/" class="flex shrink-0 items-center gap-2" aria-label="Plurimath home">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 512 512"
          class="h-8 w-8"
          aria-hidden="true"
        >
          <rect width="512" height="512" rx="112" class="fill-blue-700 dark:fill-blue-500" />
          <g fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path d="M150 132H362" class="stroke-blue-300 dark:stroke-blue-200" stroke-width="46" />
            <path d="M150 132L260 256L150 380" class="stroke-white" stroke-width="52" />
            <path d="M260 256H362" class="stroke-white" stroke-width="52" />
            <path d="M150 380H362" class="stroke-blue-300 dark:stroke-blue-200" stroke-width="46" />
          </g>
        </svg>
        <span class="brand-wordmark text-lg leading-none">
          <span class="brand-wordmark-pluri">Pluri</span><span class="brand-wordmark-math">math</span>
        </span>
      </a>

      <div class="hidden items-center gap-6 text-sm md:flex">
        <a
          v-for="item in navItems"
          :key="item.url"
          :href="item.url"
          :class="[
            'transition-colors',
            isActive(item)
              ? 'font-medium text-blue-700 dark:text-blue-400'
              : 'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white',
          ]"
          :aria-current="isActive(item) ? 'page' : undefined"
        >
          {{ item.title }}
        </a>
      </div>

      <div class="flex items-center gap-2">
        <a
          href="https://github.com/plurimath/plurimath"
          target="_blank"
          rel="noopener"
          class="github-button inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:border-gray-400 hover:text-gray-900 dark:border-gray-800 dark:text-gray-300 dark:hover:border-gray-600 dark:hover:text-white"
          aria-label="Plurimath on GitHub (opens in a new tab)"
          title="Plurimath on GitHub"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path
              d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
            />
          </svg>
        </a>

        <button
          type="button"
          class="theme-toggle inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:border-gray-400 hover:text-gray-900 dark:border-gray-800 dark:text-gray-300 dark:hover:border-gray-600 dark:hover:text-white"
          :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
          :title="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
          @click="toggleTheme"
        >
          <svg
            v-if="theme === 'dark'"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
          <svg
            v-else
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        </button>

        <button
          ref="hamburgerEl"
          type="button"
          class="hamburger inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-100 md:hidden dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-900"
          :aria-expanded="menuOpen ? 'true' : 'false'"
          aria-controls="mobile-nav"
          aria-label="Toggle site menu"
          @click="toggleMenu"
        >
          <svg v-if="!menuOpen" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
          <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <line x1="5" y1="5" x2="19" y2="19" />
            <line x1="19" y1="5" x2="5" y2="19" />
          </svg>
        </button>
      </div>
    </nav>

    <nav
      v-if="menuOpen"
      id="mobile-nav"
      class="flex flex-col gap-1 border-t border-gray-200 px-6 py-3 text-sm md:hidden dark:border-gray-800"
      aria-label="Mobile navigation"
    >
      <a
        v-for="item in navItems"
        :key="item.url"
        :href="item.url"
        :aria-current="isActive(item) ? 'page' : undefined"
        :class="[
          'rounded px-2 py-1.5 transition-colors',
          isActive(item)
            ? 'bg-blue-50 font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-400'
            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-900 dark:hover:text-white',
        ]"
        @click="closeMenu"
      >
        {{ item.title }}
      </a>
      <a
        href="https://github.com/plurimath/plurimath"
        target="_blank"
        rel="noopener"
        class="mt-1 flex items-center gap-2 rounded border-t border-gray-200 px-2 pb-1.5 pt-3 text-gray-600 transition-colors hover:text-gray-900 dark:border-gray-800 dark:text-gray-300 dark:hover:text-white"
        aria-label="Plurimath on GitHub (opens in a new tab)"
        @click="closeMenu"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path
            d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
          />
        </svg>
        <span>GitHub</span>
      </a>
    </nav>
  </header>
</template>

<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue';

const props = defineProps({
  currentPath: {
    type: String,
    default: '/',
  },
});

const navItems = [
  { title: 'Introduction', url: '/guide/introduction/' },
  { title: 'Documentation', url: '/guide/' },
  { title: 'Demo', url: '/demo/' },
  { title: 'Blog', url: '/blog/' },
  { title: 'About', url: '/about/' },
];

const menuOpen = ref(false);
const theme = ref('light');
const headerEl = ref(null);
const hamburgerEl = ref(null);

function isActive(item) {
  const path = props.currentPath;
  if (item.url === '/guide/') {
    if (path.startsWith('/guide/introduction')) return false;
    return ['/guide/', '/usage/', '/functions/', '/symbols/', '/specs/'].some(
      (prefix) => path === prefix || path.startsWith(prefix),
    );
  }
  if (item.url === '/guide/introduction/') {
    return path === item.url || path.startsWith(item.url);
  }
  return path === item.url || path.startsWith(item.url);
}

function applyTheme(next) {
  theme.value = next;
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', next);
  }
  try {
    localStorage.setItem('theme', next);
  } catch {}
}

function toggleTheme() {
  applyTheme(theme.value === 'dark' ? 'light' : 'dark');
}

function closeMenu({ returnFocus = false } = {}) {
  if (!menuOpen.value) return;
  menuOpen.value = false;
  if (returnFocus && hamburgerEl.value) hamburgerEl.value.focus();
}

function toggleMenu() {
  menuOpen.value = !menuOpen.value;
  if (menuOpen.value) {
    nextTick(() => {
      const first = headerEl.value?.querySelector('#mobile-nav a');
      if (first) first.focus();
    });
  }
}

function focusable() {
  if (!headerEl.value) return [];
  return Array.from(
    headerEl.value.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((el) => el.offsetParent !== null);
}

function onKeydown(event) {
  if (!menuOpen.value) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    closeMenu({ returnFocus: true });
    return;
  }
  if (event.key !== 'Tab') return;
  const items = focusable();
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

onMounted(() => {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') {
    theme.value = attr;
  }
  window.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>
