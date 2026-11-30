<template>
  <!--
    Plain sticky header instead of v-app-bar: VAppBar's scroll composable
    measures the page on mount (a forced layout of ~70ms, ~290ms on a mobile
    CPU) for scroll behaviors this app does not use.
  -->
  <header
    class="app-header"
    :class="{ 'app-header--scrolled': scrolled }"
  >
    <div class="app-container app-header__inner">
      <AppLogo />
      <span class="app-header__spacer" />
      <slot name="actions" />
      <ThemeMenu v-if="isPhone" />
      <ThemeSwitch v-else />
    </div>
  </header>
</template>

<script setup lang="ts">
  import { useEventListener } from '@vueuse/core'
  import { onMounted, ref } from 'vue'
  import { useIsPhone } from '@/composables/useIsPhone'
  import AppLogo from './AppLogo.vue'
  import ThemeMenu from './ThemeMenu.vue'
  import ThemeSwitch from './ThemeSwitch.vue'

  /**
   * Hairline, frosted surface and a tighter logo once content scrolls under the bar.
   * A passive listener reading scrollY only: VueUse useWindowScroll also reads
   * computed styles on init, a forced layout that cost ~120ms of boot on a
   * throttled mobile CPU.
   */
  /** Phones get the theme options behind a menu button. */
  const isPhone = useIsPhone()

  const SCROLLED_AT = 8
  const scrolled = ref(false)
  let frame = 0

  function update () {
    frame = 0
    scrolled.value = window.scrollY > SCROLLED_AT
  }

  useEventListener(window, 'scroll', () => {
    if (!frame) frame = requestAnimationFrame(update)
  }, { passive: true })

  onMounted(() => {
    frame = requestAnimationFrame(update)
  })
</script>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 1006;
  height: var(--app-header-height);
  border-bottom: var(--app-hairline);
  background: rgb(var(--v-theme-navbar));
  color: rgb(var(--v-theme-on-surface));
  transition:
    background-color var(--app-duration-base) var(--app-ease-standard),
    border-color var(--app-duration-base) var(--app-ease-standard),
    box-shadow var(--app-duration-base) var(--app-ease-standard);
}

.app-header--scrolled {
  background: color-mix(in srgb, rgb(var(--v-theme-navbar)) 86%, transparent);
  backdrop-filter: saturate(1.4) blur(12px);
  box-shadow: var(--app-shadow-float);
}

.app-header__inner :deep(.app-logo) {
  transform-origin: left center;
  transition: transform var(--app-duration-base) var(--app-ease-out);
}

.app-header--scrolled .app-header__inner :deep(.app-logo) {
  transform: scale(0.94);
}

.app-header__spacer {
  flex: 1;
}

.app-header__inner {
  display: flex;
  align-items: center;
  gap: var(--app-space-3);
  height: 100%;
}
</style>
