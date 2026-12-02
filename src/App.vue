<template>
  <v-app>
    <a
      class="skip-link"
      href="#main-content"
    >Skip to content</a>

    <AppHeader />

    <v-main
      id="main-content"
      tabindex="-1"
      class="app-main"
    >
      <!-- View Transitions API runs route changes (src/router/view-transitions.ts); this is the fallback fade. -->
      <router-view v-slot="{ Component }">
        <Transition
          name="route-fade"
          :css="fallbackFade"
        >
          <component :is="Component" />
        </Transition>
      </router-view>
    </v-main>

    <AppFooter />

    <AppToaster />

    <VueQueryDevtools
      v-if="VueQueryDevtools"
      button-position="bottom-left"
    />
  </v-app>
</template>

<script setup lang="ts">
  import { computed, defineAsyncComponent } from 'vue'
  import AppFooter from '@/components/app/AppFooter.vue'
  import AppHeader from '@/components/app/AppHeader.vue'
  import AppToaster from '@/components/app/AppToaster.vue'
  import { useThemePreference } from '@/composables/useThemePreference'
  import { useReducedMotion } from '@/lib/motion'
  import { supportsViewTransitions } from '@/router/view-transitions'

  // Apply the persisted light / dark / system preference before first paint of content.
  useThemePreference()

  const reducedMotion = useReducedMotion()
  const fallbackFade = computed(() => !supportsViewTransitions() && !reducedMotion.value)

  // Dev only, lazy loaded: dropped from the production bundle.
  const VueQueryDevtools = import.meta.env.DEV
    ? defineAsyncComponent(() => import('@tanstack/vue-query-devtools').then(m => m.VueQueryDevtools))
    : null
</script>

<style scoped>
.skip-link {
  position: fixed;
  top: var(--app-space-2);
  left: var(--app-space-2);
  z-index: 10000;
  padding: var(--app-space-2) var(--app-space-4);
  border-radius: var(--app-radius-sm);
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  font-weight: 600;
  text-decoration: none;
  transform: translateY(-150%);
  transition: transform var(--app-duration-fast) var(--app-ease-out);
}

.skip-link:focus-visible {
  transform: none;
}

/* Footer always starts below the fold: no layout shift while a lazy page or its data loads. */
.app-main {
  min-height: 100dvh;
}

.app-main:focus {
  outline: none;
}
</style>
