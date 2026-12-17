<template>
  <header class="sticky top-0 z-40 border-b border-gray-200 bg-white/80 backdrop-blur dark:border-gray-800 dark:bg-gray-950/80">
    <nav class="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-6" aria-label="Main navigation">
      <a href="/" class="flex shrink-0 items-center gap-2 text-lg font-bold">
        <svg
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 512 512"
          class="h-6 w-6 text-blue-700 dark:text-blue-400"
        >
          <path
            fill="currentColor"
            d="M239.1 6.3l-208 78c-18.7 7-31.1 25-31.1 45v225.1c0 18.2 10.3 34.8 26.5 42.9l208 104c13.5 6.8 29.4 6.8 42.9 0l208-104c16.3-8.1 26.5-24.8 26.5-42.9V129.3c0-20-12.4-37.9-31.1-44.9l-208-78C262 2.2 250 2.2 239.1 6.3zM256 34.2l224 84v.3l-224 97.1-224-97.1v-.3l224-84zM32 153.4l208 90.1v224.7l-208-104V153.4zm240 314.8V243.5l208-90.1v210.9L272 468.2z"
          />
        </svg>
        <span>Plurimath</span>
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
          :target="item.external ? '_blank' : undefined"
          :rel="item.external ? 'noopener' : undefined"
        >
          {{ item.title }}
        </a>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="theme-toggle inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:bg-gray-100 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-900"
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
          type="button"
          class="hamburger inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-100 md:hidden dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-900"
          :aria-expanded="menuOpen ? 'true' : 'false'"
          aria-controls="mobile-nav"
          aria-label="Toggle site menu"
          @click="menuOpen = !menuOpen"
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
        :target="item.external ? '_blank' : undefined"
        :rel="item.external ? 'noopener' : undefined"
        :class="[
          'rounded px-2 py-1.5 transition-colors',
          isActive(item)
            ? 'bg-blue-50 font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-400'
            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-900 dark:hover:text-white',
        ]"
        @click="item.external && (menuOpen = false)"
      >
        {{ item.title }}
      </a>
    </nav>
  </header>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';

const props = defineProps({
  currentPath: {
    type: String,
    default: '/',
  },
});

const navItems = [
  { title: 'Introduction', url: '/guide/introduction/' },
  { title: 'Documentation', url: '/guide/', group: 'docs' },
  { title: 'Demo', url: '/demo/' },
  { title: 'Blog', url: '/blog/' },
  { title: 'About', url: '/about/' },
  { title: 'GitHub', url: 'https://github.com/plurimath/plurimath', external: true },
];

const menuOpen = ref(false);
const theme = ref('light');

function isActive(item) {
  if (item.external) return false;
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

function onKeydown(event) {
  if (event.key === 'Escape' && menuOpen.value) {
    menuOpen.value = false;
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
