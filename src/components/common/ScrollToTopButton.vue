<template>
  <!-- Icon-only button; the aria-label gives it a name for screen readers. -->
  <v-fab-transition>
    <v-btn
      v-show="visible"
      aria-label="Go to top of page"
      class="scroll-to-top"
      color="primary"
      elevation="8"
      icon="mdi-arrow-up"
      size="large"
      @click="scrollToTop"
    />
  </v-fab-transition>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue'

  const props = withDefaults(defineProps<{
    /** How far down (px) the page must be scrolled before the button shows. */
    threshold?: number
  }>(), {
    threshold: 300,
  })

  const visible = ref(false)

  function updateVisibility () {
    visible.value = window.scrollY > props.threshold
  }

  function scrollToTop () {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  // Lifecycle: listen to scrolling while mounted, and stop when unmounted.
  onMounted(() => {
    window.addEventListener('scroll', updateVisibility, { passive: true })
    updateVisibility()
  })
  onBeforeUnmount(() => window.removeEventListener('scroll', updateVisibility))
</script>

<style scoped>
.scroll-to-top {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 1004; /* above the navigation drawer, below dialogs and snackbars */
}
</style>
