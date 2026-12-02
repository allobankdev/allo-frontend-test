<template>
  <a
    :href="href"
    class="back-link"
    @click="onClick"
  >
    <span
      class="back-link__arrow"
      aria-hidden="true"
    >
      <AppIcon
        :icon="mdiArrowLeft"
        size="18"
        motion="nudge-left"
      />
    </span>
    <span class="back-link__label"><slot>All rockets</slot></span>
  </a>
</template>

<script setup lang="ts">
  /**
   * Back to the rocket list, keeping whatever filters the user had.
   *
   * When the previous history entry is the list (`history.state.back`, written
   * by vue-router), go back in history: filters in the URL and the scroll
   * position are restored for free. Otherwise (deep link, new tab) push the
   * list route. Modified clicks (new tab / window) keep native link behavior.
   */
  import { mdiArrowLeft } from '@mdi/js'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import AppIcon from '@/components/app/AppIcon.vue'

  const props = withDefaults(defineProps<{
    /** Route used when there is no list entry to go back to. */
    fallback?: string
  }>(), {
    fallback: '/',
  })

  const router = useRouter()
  const route = useRoute()

  /** Previous full path when it was the list screen, else null. */
  const listBackPath = computed<string | null>(() => {
    // Reading route.fullPath makes this re-evaluate on every navigation.
    if (!route.fullPath || typeof window === 'undefined') return null
    const back: unknown = (window.history.state as { back?: unknown } | null)?.back
    if (typeof back !== 'string' || !back.startsWith('/')) return null
    const resolved = router.resolve(back)
    return resolved.path === props.fallback ? resolved.fullPath : null
  })

  const href = computed(() => router.resolve(listBackPath.value ?? props.fallback).href)

  function onClick (event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (listBackPath.value) router.back()
    else void router.push(props.fallback)
  }
</script>

<style scoped>
.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--app-space-2);
  min-height: 40px;
  padding: 0 var(--app-space-3) 0 var(--app-space-2);
  border-radius: var(--app-radius-pill);
  color: rgb(var(--v-theme-on-surface));
  font-size: 0.875rem;
  font-weight: 550;
  text-decoration: none;
  transition: background-color var(--app-duration-fast) var(--app-ease-standard);
}

.back-link:hover {
  background: color-mix(in srgb, rgb(var(--v-theme-on-surface)) 6%, transparent);
}

.back-link__arrow {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: var(--app-hairline);
  border-radius: var(--app-radius-pill);
  transition: transform var(--app-duration-base) var(--app-ease-spring),
    border-color var(--app-duration-fast) var(--app-ease-standard);
}

.back-link:hover .back-link__arrow,
.back-link:focus-visible .back-link__arrow {
  transform: translateX(-3px);
  border-color: rgb(var(--v-theme-secondary));
  color: rgb(var(--v-theme-secondary));
}

.back-link:active .back-link__arrow {
  transform: translateX(-5px);
}

.back-link:focus-visible {
  outline: var(--app-focus-ring-width) solid var(--app-focus-ring-color);
  outline-offset: var(--app-focus-ring-offset);
  border-radius: var(--app-radius-pill);
}
</style>
