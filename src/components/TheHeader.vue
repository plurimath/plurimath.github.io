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

      <div class="hidden items-center gap-5 text-sm lg:flex">
        <template v-for="item in navItems" :key="item.url">
          <div
            v-if="item.children"
            class="relative"
            @keydown="onSolutionsKeydown"
            @focusout="onSolutionsFocusout"
          >
            <button
              type="button"
              :class="[
                'inline-flex items-center gap-1 transition-colors',
                isActive(item)
                  ? 'font-medium text-blue-700 dark:text-blue-400'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white',
              ]"
              aria-controls="solutions-menu"
              aria-haspopup="true"
              :aria-expanded="solutionsOpen ? 'true' : 'false'"
              @click="toggleSolutions"
            >
              {{ item.title }}
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                :class="['transition-transform', solutionsOpen && 'rotate-180']"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div
              v-show="solutionsOpen"
              id="solutions-menu"
              class="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2"
            >
              <div class="w-80 rounded-xl border border-gray-200 bg-white p-2 shadow-xl dark:border-gray-700 dark:bg-gray-900">
                <a
                  :href="solutionsHub.url"
                  :aria-current="currentPath === solutionsHub.url ? 'page' : undefined"
                  class="flex items-center justify-between rounded-lg px-3 py-2 font-medium text-blue-700 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/60"
                  @click="closeSolutions"
                >
                  {{ solutionsHub.title }}
                  <span aria-hidden="true">&rarr;</span>
                </a>
                <div class="my-1 border-t border-gray-200 dark:border-gray-800"></div>
                <a
                  v-for="child in item.children"
                  :key="child.url"
                  :href="child.url"
                  :aria-current="currentPath === child.url ? 'page' : undefined"
                  :class="[
                    'block rounded-lg px-3 py-2 transition-colors',
                    currentPath === child.url
                      ? 'bg-blue-50 font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-400'
                      : 'text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800/60',
                  ]"
                  @click="closeSolutions"
                >
                  {{ child.title }}
                </a>
              </div>
            </div>
          </div>
          <a
            v-else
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
        </template>
      </div>

      <div class="flex items-center gap-2">
        <a
          href="/guide/quickstart/"
          class="hidden rounded-lg bg-blue-700 px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-blue-800 lg:inline-flex"
        >
          Get started
        </a>
        <button
          ref="searchTrigger"
          type="button"
          class="search-trigger inline-flex h-8 items-center justify-center gap-1.5 rounded-full border border-gray-200 px-2 text-gray-600 transition hover:border-gray-400 hover:text-gray-900 sm:px-3 dark:border-gray-800 dark:text-gray-300 dark:hover:border-gray-600 dark:hover:text-white"
          aria-label="Search the site"
          aria-haspopup="dialog"
          :title="`Search (${shortcutLabel})`"
          @click="openSearch"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <span class="hidden text-xs font-medium sm:inline">Search</span>
          <kbd class="hidden rounded border border-gray-200 px-1 font-mono text-[10px] leading-4 text-gray-400 lg:inline-block dark:border-gray-700 dark:text-gray-500">
            {{ shortcutLabel }}
          </kbd>
        </button>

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
          class="hamburger inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-100 lg:hidden dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-900"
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
      class="flex flex-col gap-1 border-t border-gray-200 px-6 py-3 text-sm lg:hidden dark:border-gray-800"
      aria-label="Mobile navigation"
    >
      <template v-for="item in navItems" :key="`mobile-${item.url}`">
        <div v-if="item.children" class="flex flex-col gap-0.5">
          <a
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
          <div class="ml-3 flex flex-col gap-0.5 border-l border-gray-200 pl-2 dark:border-gray-800">
            <a
              v-for="child in item.children"
              :key="child.url"
              :href="child.url"
              :aria-current="currentPath === child.url ? 'page' : undefined"
              :class="[
                'rounded px-2 py-1.5 transition-colors',
                currentPath === child.url
                  ? 'bg-blue-50 font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-400'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-900 dark:hover:text-white',
              ]"
              @click="closeMenu"
            >
              {{ child.title }}
            </a>
          </div>
        </div>
        <a
          v-else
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
      </template>
      <a
        href="/guide/quickstart/"
        class="mt-2 rounded-lg bg-blue-700 px-3 py-2 text-center font-medium text-white transition hover:bg-blue-800"
        @click="closeMenu"
      >
        Get started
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

    <div
      v-if="searchOpen"
      class="search-overlay fixed inset-0 z-50 flex items-start justify-center bg-gray-950/40 px-4 pt-[10vh] backdrop-blur-sm dark:bg-black/60"
      @click.self="closeSearch"
    >
      <div
        ref="dialogEl"
        role="dialog"
        aria-modal="true"
        aria-label="Search Plurimath"
        class="w-full max-w-xl overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900"
      >
        <div class="flex items-center gap-3 border-b border-gray-200 px-4 dark:border-gray-800">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0 text-gray-400" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref="searchInput"
            v-model="searchQuery"
            type="search"
            placeholder="Search functions, guides, pages…"
            autocomplete="off"
            spellcheck="false"
            class="h-12 w-full bg-transparent text-base outline-none placeholder:text-gray-400 dark:text-gray-100"
            role="combobox"
            aria-expanded="true"
            aria-controls="site-search-results"
            aria-autocomplete="list"
            :aria-activedescendant="resultLinks.length ? activeId : undefined"
            aria-label="Search query"
            @keydown="onSearchKeydown"
          />
          <kbd class="hidden shrink-0 rounded border border-gray-200 px-1.5 py-0.5 font-mono text-[11px] text-gray-500 sm:inline-block dark:border-gray-700 dark:text-gray-400">
            Esc
          </kbd>
        </div>

        <ul
          id="site-search-results"
          role="listbox"
          aria-label="Search results"
          class="max-h-[55vh] overflow-y-auto p-2"
        >
          <li
            v-if="searchState === 'loading' && searchEntries.length === 0"
            class="px-3 py-6 text-center text-sm text-gray-500 dark:text-gray-400"
          >
            Loading search index…
          </li>
          <li
            v-else-if="searchState === 'error' && resultLinks.length === 0"
            class="px-3 py-6 text-center text-sm text-gray-500 dark:text-gray-400"
          >
            The search index failed to load. Try the{' '}
            <a href="/functions/" class="font-medium text-blue-700 hover:underline dark:text-blue-400">functions</a>{' '}
            or{' '}
            <a href="/symbols/" class="font-medium text-blue-700 hover:underline dark:text-blue-400">symbols</a>{' '}
            pages instead.
          </li>
          <li v-for="(item, index) in resultLinks" :key="item.url + item.kind" role="presentation">
            <a
              :id="`site-search-option-${index}`"
              :href="item.url"
              role="option"
              tabindex="-1"
              :aria-selected="index === selectedIndex ? 'true' : 'false'"
              class="flex flex-col gap-0.5 rounded-lg px-3 py-2 transition-colors"
              :class="
                index === selectedIndex
                  ? 'bg-blue-50 dark:bg-blue-950/60'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-800/60'
              "
              @mouseenter="selectedIndex = index"
            >
              <span class="flex items-baseline justify-between gap-3">
                <span class="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                  {{ item.title }}
                </span>
                <span class="shrink-0 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                  {{ item.kind }}
                </span>
              </span>
              <span v-if="item.description" class="line-clamp-1 text-xs text-gray-500 dark:text-gray-400">
                {{ item.description }}
              </span>
            </a>
          </li>
        </ul>

        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 px-4 py-2 text-[11px] text-gray-500 dark:border-gray-800 dark:text-gray-400">
          <span>
            <span aria-hidden="true">&uarr;&darr;</span> to navigate
            <span aria-hidden="true">&middot;</span> Enter to open
            <span aria-hidden="true">&middot;</span> Esc to close
          </span>
          <span class="hidden sm:inline">
            Press <kbd class="rounded border border-gray-200 px-1 font-mono text-[10px] dark:border-gray-700">/</kbd> to filter a page
          </span>
        </div>
      </div>
    </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount, watch } from 'vue';
import { solutionPages, solutionsHub } from '../data/solutions';

const props = defineProps({
  currentPath: {
    type: String,
    default: '/',
  },
});

const navItems = [
  {
    title: 'Solutions',
    url: solutionsHub.url,
    children: solutionPages.map((page) => ({
      title: page.navTitle,
      url: page.href,
    })),
  },
  { title: 'Docs', url: '/guide/' },
  { title: 'Demo', url: '/demo/' },
  { title: 'Compare', url: '/compare/' },
  { title: 'Blog', url: '/blog/' },
  { title: 'About', url: '/about/' },
];

const menuOpen = ref(false);
const solutionsOpen = ref(false);
const theme = ref('light');
const headerEl = ref(null);
const hamburgerEl = ref(null);

function matchesPrefix(path, prefix) {
  return path === prefix || path.startsWith(prefix);
}

function isActive(item) {
  const path = props.currentPath;
  if (item.url === '/guide/') {
    return ['/guide/', '/usage/', '/functions/', '/symbols/', '/specs/', '/docs/'].some((prefix) =>
      matchesPrefix(path, prefix),
    );
  }
  if (item.url === '/about/') {
    return ['/about/', '/brand/'].some((prefix) => matchesPrefix(path, prefix));
  }
  return matchesPrefix(path, item.url);
}

function solutionsMenu() {
  return headerEl.value?.querySelector('#solutions-menu');
}

function solutionsTrigger() {
  return headerEl.value?.querySelector('[aria-controls="solutions-menu"]');
}

function openSolutions({ focusFirst = false } = {}) {
  solutionsOpen.value = true;
  if (focusFirst) {
    nextTick(() => {
      const first = solutionsMenu()?.querySelector('a');
      if (first) first.focus();
    });
  }
}

function closeSolutions({ returnFocus = false } = {}) {
  if (!solutionsOpen.value) return;
  solutionsOpen.value = false;
  if (returnFocus) solutionsTrigger()?.focus();
}

function toggleSolutions() {
  if (solutionsOpen.value) closeSolutions();
  else openSolutions();
}

function onSolutionsKeydown(event) {
  if (event.key === 'Escape' && solutionsOpen.value) {
    event.preventDefault();
    event.stopPropagation();
    closeSolutions({ returnFocus: true });
    return;
  }
  if (event.key === 'ArrowDown') {
    if (!solutionsOpen.value || event.target === solutionsTrigger()) {
      event.preventDefault();
      openSolutions({ focusFirst: true });
    }
  }
}

function onSolutionsFocusout(event) {
  if (!solutionsOpen.value) return;
  const next = event.relatedTarget;
  if (next instanceof Node && event.currentTarget?.contains(next)) return;
  closeSolutions();
}

function onDocumentClick(event) {
  if (!solutionsOpen.value) return;
  const target = event.target;
  if (!(target instanceof Node)) return;
  const trigger = solutionsTrigger();
  const menu = solutionsMenu();
  if (trigger?.contains(target) || menu?.contains(target)) return;
  closeSolutions();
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

// ---------------------------------------------------------------------------
// Command palette (search)
// ---------------------------------------------------------------------------

const searchTrigger = ref(null);
const searchInput = ref(null);
const dialogEl = ref(null);
const searchOpen = ref(false);
const searchQuery = ref('');
const searchEntries = ref([]);
const searchState = ref('idle'); // idle | loading | ready | error
const selectedIndex = ref(0);
const isMac = ref(true);

const shortcutLabel = computed(() => (isMac.value ? '⌘K' : 'Ctrl K'));

const resultLinks = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  const entries = searchEntries.value;
  let results = [];

  if (!query) {
    results = entries.filter((entry) => entry.kind === 'Page').slice(0, 8);
  } else {
    const terms = query.split(/\s+/).filter(Boolean);
    const scored = [];
    for (const entry of entries) {
      const haystack = `${entry.title} ${entry.description} ${entry.keywords} ${entry.kind}`.toLowerCase();
      if (!terms.every((term) => haystack.includes(term))) continue;
      const title = entry.title.toLowerCase();
      let score = 0;
      if (title === query) score += 100;
      else if (title.startsWith(query)) score += 60;
      else if (title.includes(query)) score += 30;
      if (entry.kind === 'Function') score += 5;
      if (entry.kind === 'Page') score += 2;
      scored.push({ entry, score });
    }
    scored.sort(
      (a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title),
    );
    results = scored.slice(0, 12).map((item) => item.entry);
    if (searchQuery.value.trim()) {
      results.push({
        title: `Search symbols for “${searchQuery.value.trim()}”`,
        url: `/symbols/?q=${encodeURIComponent(searchQuery.value.trim())}`,
        kind: 'Symbols',
        description: 'Open the symbol table filtered by this query.',
      });
    }
  }
  return results;
});

const activeId = computed(() => `site-search-option-${selectedIndex.value}`);

async function loadSearchIndex() {
  if (searchState.value === 'loading' || searchState.value === 'ready') return;
  searchState.value = 'loading';
  try {
    const response = await fetch('/search-index.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    searchEntries.value = await response.json();
    searchState.value = 'ready';
  } catch (error) {
    console.error('Failed to load the search index:', error);
    searchState.value = 'error';
  }
}

function openSearch() {
  if (searchOpen.value) return;
  searchOpen.value = true;
  loadSearchIndex();
  nextTick(() => {
    searchInput.value?.focus();
    searchInput.value?.select();
  });
}

function closeSearch() {
  if (!searchOpen.value) return;
  searchOpen.value = false;
  searchQuery.value = '';
  selectedIndex.value = 0;
  nextTick(() => searchTrigger.value?.focus());
}

function navigateTo(item) {
  if (!item) return;
  window.location.assign(item.url);
}

function onSearchKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeSearch();
    return;
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    if (resultLinks.value.length) {
      selectedIndex.value = (selectedIndex.value + 1) % resultLinks.value.length;
    }
    return;
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault();
    if (resultLinks.value.length) {
      selectedIndex.value =
        (selectedIndex.value - 1 + resultLinks.value.length) % resultLinks.value.length;
    }
    return;
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    navigateTo(resultLinks.value[selectedIndex.value]);
    return;
  }
  if (event.key === 'Tab') {
    event.preventDefault();
    searchInput.value?.focus();
  }
}

watch(searchQuery, () => {
  selectedIndex.value = 0;
});

watch(resultLinks, (list) => {
  if (selectedIndex.value > list.length - 1) {
    selectedIndex.value = Math.max(0, list.length - 1);
  }
});

watch(searchOpen, (open) => {
  if (typeof document === 'undefined') return;
  document.body.style.overflow = open ? 'hidden' : '';
});

function isEditable(target) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function onGlobalKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (searchOpen.value) closeSearch();
    else openSearch();
    return;
  }
  if (searchOpen.value && event.key === 'Escape') {
    event.preventDefault();
    closeSearch();
    return;
  }
  if (searchOpen.value) return;
  if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
    if (isEditable(event.target)) return;
    const filter = document.querySelector('[data-quick-filter]');
    if (filter instanceof HTMLElement && filter.offsetParent !== null) {
      event.preventDefault();
      filter.focus();
      if ('select' in filter && typeof filter.select === 'function') filter.select();
    } else {
      event.preventDefault();
      openSearch();
    }
  }
}

onMounted(() => {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') {
    theme.value = attr;
  }
  isMac.value = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
  window.addEventListener('keydown', onKeydown);
  window.addEventListener('keydown', onGlobalKeydown);
  document.addEventListener('click', onDocumentClick);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
  window.removeEventListener('keydown', onGlobalKeydown);
  document.removeEventListener('click', onDocumentClick);
  document.body.style.overflow = '';
});
</script>
