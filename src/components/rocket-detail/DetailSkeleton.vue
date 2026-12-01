<template>
  <div
    class="detail-skeleton"
    role="status"
    aria-live="polite"
  >
    <span class="visually-hidden">Loading rocket details</span>

    <!-- Mirrors RocketHero: same grid, same image aspect ratio. -->
    <div
      class="detail-skeleton__hero"
      aria-hidden="true"
    >
      <div
        class="detail-skeleton__image app-shimmer"
        :style="{ aspectRatio: String(aspectRatio) }"
      />
      <div class="detail-skeleton__content">
        <div class="detail-skeleton__row">
          <span class="bone app-shimmer bone--eyebrow" />
          <span class="bone app-shimmer bone--pill" />
          <span class="bone app-shimmer bone--pill" />
        </div>
        <span class="bone app-shimmer bone--title" />
        <span class="bone app-shimmer bone--line bone--short" />
        <div class="detail-skeleton__copy">
          <span class="bone app-shimmer bone--line" />
          <span class="bone app-shimmer bone--line" />
          <span class="bone app-shimmer bone--line" />
          <span class="bone app-shimmer bone--line bone--medium" />
        </div>
      </div>
    </div>

    <!-- Mirrors RocketFacts -->
    <div
      class="detail-skeleton__facts"
      aria-hidden="true"
    >
      <div
        v-for="n in 4"
        :key="n"
        class="detail-skeleton__tile"
      >
        <span class="bone app-shimmer bone--label" />
        <span class="bone app-shimmer bone--value" />
        <span class="bone app-shimmer bone--label" />
      </div>
    </div>

    <!-- Mirrors RocketSpecs -->
    <div
      class="detail-skeleton__specs"
      aria-hidden="true"
    >
      <div
        v-for="n in 6"
        :key="n"
        class="detail-skeleton__spec"
      >
        <span class="bone app-shimmer bone--label" />
        <span class="bone app-shimmer bone--label" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  /**
   * Loading placeholder shaped exactly like the loaded detail page so content
   * swaps in without layout shift.
   */
  import { HERO_ASPECT_RATIO as aspectRatio } from './detail-format'
</script>

<style scoped>
.detail-skeleton {
  display: grid;
  gap: var(--app-space-8);
}

.detail-skeleton__hero {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  gap: clamp(var(--app-space-5), 4vw, var(--app-space-8));
  align-items: start;
}

.detail-skeleton__image {
  width: 100%;
  border-radius: var(--app-radius-lg);
}

.detail-skeleton__content {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-4);
  padding-top: var(--app-space-2);
}

.detail-skeleton__row {
  display: flex;
  gap: var(--app-space-2);
}

.detail-skeleton__copy {
  display: grid;
  gap: var(--app-space-3);
  padding-top: var(--app-space-4);
  border-top: var(--app-hairline);
}

.bone {
  display: block;
  border-radius: var(--app-radius-xs);
}

.bone--eyebrow { width: 120px; height: 18px; }
.bone--pill { width: 72px; height: 26px; border-radius: var(--app-radius-pill); }
.bone--title { width: min(100%, 420px); height: clamp(2.25rem, 1.6rem + 3vw, 4rem); }
.bone--line { width: 100%; height: 14px; }
.bone--short { width: 45%; }
.bone--medium { width: 70%; }
.bone--label { width: 96px; height: 12px; }
.bone--value { width: 60%; height: 32px; }

.detail-skeleton__facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: var(--app-space-3);
  padding-top: calc(0.8125rem * 1.15 + var(--app-space-4));
}

.detail-skeleton__tile {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-3);
  min-height: 132px;
  padding: var(--app-space-4) var(--app-space-5) var(--app-space-5);
  border: var(--app-hairline);
  border-radius: var(--app-radius-md);
}

.detail-skeleton__specs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  column-gap: var(--app-space-6);
  border-top: var(--app-hairline);
}

.detail-skeleton__spec {
  display: flex;
  justify-content: space-between;
  padding: var(--app-space-4) 0;
  border-bottom: var(--app-hairline);
}

@media (max-width: 599.98px) {
  .detail-skeleton__hero {
    grid-template-columns: minmax(0, 1fr);
  }

  .detail-skeleton__content {
    padding-top: 0;
  }
}
</style>
