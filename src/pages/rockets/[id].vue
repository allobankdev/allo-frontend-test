<template>
  <div class="rocket-detail">
    <div class="rocket-detail__bar">
      <div class="app-container rocket-detail__bar-inner">
        <BackLink />
        <Transition name="refresh-fade">
          <span
            v-if="isRefreshing"
            class="rocket-detail__refreshing"
          >
            <v-progress-circular
              indeterminate
              size="12"
              width="1.5"
              aria-hidden="true"
            />
            Refreshing
          </span>
        </Transition>
        <span
          class="visually-hidden"
          aria-live="polite"
        >{{ liveMessage }}</span>
      </div>
    </div>

    <div class="app-container rocket-detail__body">
      <template v-if="isNotFound">
        <h1 class="visually-hidden">
          Rocket not found
        </h1>
        <RocketNotFound :id="id" />
      </template>

      <AsyncBoundary
        v-else
        :status="boundaryStatus"
        :error="error"
        :is-retrying="isFetching"
        @retry="retry"
      >
        <template #loading>
          <DetailSkeleton />
        </template>
        <template #error="{ message }">
          <h1 class="visually-hidden">
            Rocket details unavailable
          </h1>
          <ErrorState
            title="Could not load this rocket"
            :message="message"
            :retrying="isFetching"
            @retry="retry"
          />
        </template>

        <article
          v-if="rocket"
          :key="rocket.id"
          class="rocket-detail__article"
          :aria-busy="isRefreshing"
        >
          <RocketHero
            ref="hero"
            :rocket="rocket"
          />
          <RocketFacts :rocket="rocket" />
          <RocketSpecs :rocket="rocket" />
        </article>
      </AsyncBoundary>
    </div>
  </div>
</template>

<script setup lang="ts">
  /**
   * Rocket detail screen.
   *
   * Data: useRocketQuery renders the list cache entry instantly (placeholder)
   * and refreshes from the detail endpoint in the background. Local rockets
   * never hit the network.
   *
   * Lifecycle: focus the rocket name once it renders (on mount and on id
   * change) for screen reader and keyboard users; scroll to top and refocus
   * when the route param changes while this page stays mounted.
   */
  import { computed, nextTick, onMounted, useTemplateRef, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import BackLink from '@/components/rocket-detail/BackLink.vue'
  import DetailSkeleton from '@/components/rocket-detail/DetailSkeleton.vue'
  import RocketFacts from '@/components/rocket-detail/RocketFacts.vue'
  import RocketHero from '@/components/rocket-detail/RocketHero.vue'
  import RocketNotFound from '@/components/rocket-detail/RocketNotFound.vue'
  import RocketSpecs from '@/components/rocket-detail/RocketSpecs.vue'
  import AsyncBoundary from '@/components/states/AsyncBoundary.vue'
  import ErrorState from '@/components/states/ErrorState.vue'
  import { useRocketQuery } from '@/features/rockets/queries'
  import { APP_NAME } from '@/router'

  definePage({
    meta: { title: 'Rocket' },
  })

  const route = useRoute('/rockets/[id]')
  const id = computed(() => route.params.id)

  const {
    rocket,
    error,
    isError,
    isFetching,
    isNotFound,
    isPlaceholderData,
    refetch,
  } = useRocketQuery(id)

  /** A rocket on screen wins over a background error (placeholder kept). */
  const boundaryStatus = computed(() => {
    if (rocket.value) return 'success'
    return isError.value ? 'error' : 'pending'
  })

  const isRefreshing = computed(() => isPlaceholderData.value && isFetching.value)

  const liveMessage = computed(() => {
    if (isNotFound.value) return 'Rocket not found'
    if (isError.value && !rocket.value) return 'Could not load this rocket'
    return rocket.value && !isPlaceholderData.value ? `${rocket.value.name} details loaded` : ''
  })

  function retry () {
    void refetch()
  }

  // Document title follows the rocket name. The router afterEach sets the
  // static meta title first; this runs after it, on the rendered page.
  watch(
    () => rocket.value?.name,
    name => {
      if (name) document.title = `${name} | ${APP_NAME}`
    },
    { immediate: true },
  )

  const hero = useTemplateRef<InstanceType<typeof RocketHero>>('hero')

  // First focus: on mount when the placeholder already rendered the hero,
  // otherwise as soon as the hero appears after loading.
  onMounted(() => hero.value?.focusHeading())
  watch(hero, (instance, previous) => {
    if (instance && !previous) instance.focusHeading()
  }, { flush: 'post' })

  // Same page instance, new rocket (e.g. browser back between two details).
  watch(id, async (next, previous) => {
    if (next === previous) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    await nextTick()
    hero.value?.focusHeading()
  })
</script>

<style scoped>
.rocket-detail {
  padding-bottom: var(--app-space-9);
}

.rocket-detail__bar {
  position: sticky;
  top: var(--app-header-height);
  z-index: 5;
  border-bottom: var(--app-hairline);
  background: color-mix(in srgb, rgb(var(--v-theme-background)) 88%, transparent);
  backdrop-filter: saturate(1.4) blur(10px);
}

.rocket-detail__bar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--app-space-3);
  min-height: 56px;
}

.rocket-detail__refreshing {
  display: inline-flex;
  align-items: center;
  gap: var(--app-space-2);
  font-family: var(--app-font-mono);
  font-size: 0.75rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rocket-detail__body {
  padding-top: clamp(var(--app-space-5), 4vw, var(--app-space-7));
}

.rocket-detail__article {
  display: grid;
  gap: clamp(var(--app-space-7), 6vw, var(--app-space-8));
}

.refresh-fade-enter-active,
.refresh-fade-leave-active {
  transition: opacity var(--app-duration-base) var(--app-ease-standard);
}

.refresh-fade-enter-from,
.refresh-fade-leave-to {
  opacity: 0;
}
</style>
