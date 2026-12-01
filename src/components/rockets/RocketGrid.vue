<template>
  <div
    v-if="loading"
    class="rocket-grid-wrap"
    role="status"
  >
    <span class="visually-hidden">Loading rockets</span>
    <ul
      class="rocket-grid"
      role="list"
    >
      <li
        v-for="n in skeletonCount"
        :key="n"
        class="rocket-grid__item"
      >
        <RocketCardSkeleton />
      </li>
    </ul>
  </div>

  <TransitionGroup
    v-else
    tag="ul"
    class="rocket-grid"
    role="list"
    :aria-label="label"
    name="rocket-grid"
    appear
    :appear-active-class="reducedMotion ? undefined : 'rocket-grid-appear-active'"
    :appear-from-class="reducedMotion ? undefined : 'rocket-grid-enter-from'"
    @before-leave="pinLeaving"
  >
    <li
      v-for="(rocket, index) in rockets"
      :key="rocket.id"
      class="rocket-grid__item"
      :style="reducedMotion ? undefined : { '--stagger': `${staggerDelay(index)}s` }"
    >
      <RocketCard
        :rocket="rocket"
        :eager="index < eagerCount"
      />
    </li>
  </TransitionGroup>
</template>

<script setup lang="ts">
  import type { Rocket } from '@/features/rockets/model'
  import { staggerDelay, useReducedMotion } from '@/lib/motion'
  import RocketCard from './RocketCard.vue'
  import RocketCardSkeleton from './RocketCardSkeleton.vue'

  withDefaults(defineProps<{
    rockets?: readonly Rocket[]
    loading?: boolean
    skeletonCount?: number
    /** Cards whose image loads eagerly (roughly the first row). */
    eagerCount?: number
    label?: string
  }>(), {
    rockets: () => [],
    loading: false,
    skeletonCount: 8,
    eagerCount: 4,
    label: 'Rockets',
  })

  const reducedMotion = useReducedMotion()

  /**
   * Take leaving cards out of the grid flow at their current position so the
   * remaining cards can FLIP into place while the leaver fades out.
   */
  function pinLeaving (el: Element) {
    if (!(el instanceof HTMLElement)) return
    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = el
    el.style.left = `${offsetLeft}px`
    el.style.top = `${offsetTop}px`
    el.style.width = `${offsetWidth}px`
    el.style.height = `${offsetHeight}px`
  }
</script>

<style scoped>
.rocket-grid {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--app-space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 600px) {
  .rocket-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 840px) {
  .rocket-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--app-space-5);
  }
}

@media (min-width: 1145px) {
  .rocket-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.rocket-grid__item {
  min-width: 0;
}

/* First load: staggered rise */
.rocket-grid-appear-active {
  transition:
    opacity var(--app-duration-slow) var(--app-ease-out),
    transform var(--app-duration-slow) var(--app-ease-out);
  transition-delay: var(--stagger, 0s);
}

/* Filter / sort: enter, leave, and FLIP move */
.rocket-grid-enter-active {
  transition:
    opacity var(--app-duration-base) var(--app-ease-out),
    transform var(--app-duration-base) var(--app-ease-out);
}

.rocket-grid-enter-from {
  opacity: 0;
  transform: translateY(12px) scale(0.98);
}

.rocket-grid-leave-active {
  position: absolute;
  transition:
    opacity var(--app-duration-fast) var(--app-ease-in),
    transform var(--app-duration-fast) var(--app-ease-in);
  pointer-events: none;
}

.rocket-grid-leave-to {
  opacity: 0;
  transform: scale(0.96);
}

.rocket-grid-move {
  transition: transform var(--app-duration-slow) var(--app-ease-out);
}
</style>
