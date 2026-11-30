<template>
  <section
    class="app-container not-found"
    aria-labelledby="not-found-title"
  >
    <p
      class="not-found__code"
      aria-hidden="true"
    >
      404
    </p>
    <div class="not-found__body">
      <p class="not-found__eyebrow">
        <span class="not-found__eyebrow-mark" />
        Signal lost
      </p>
      <h1
        id="not-found-title"
        class="not-found__title"
      >
        This page drifted out of orbit
      </h1>
      <p class="not-found__lede">
        We could not find <code class="not-found__path">{{ route.fullPath }}</code>.
        Check the address or head back to the rocket list.
      </p>
      <div class="not-found__actions">
        <v-btn
          to="/"
          color="primary"
          variant="flat"
          size="large"
          class="not-found__cta"
        >
          <template #prepend>
            <AppIcon
              :icon="mdiArrowLeft"
              motion="nudge-left"
            />
          </template>
          Back to rockets
        </v-btn>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { mdiArrowLeft } from '@mdi/js'
  import { useRoute } from 'vue-router'
  import AppIcon from '@/components/app/AppIcon.vue'

  definePage({
    meta: { title: 'Page not found' },
  })

  const route = useRoute()
</script>

<style scoped>
.not-found {
  display: grid;
  gap: var(--app-space-5);
  align-items: end;
  padding-block: clamp(var(--app-space-7), 10vw, var(--app-space-9));
}

@media (min-width: 840px) {
  .not-found {
    grid-template-columns: auto minmax(0, 1fr);
    gap: var(--app-space-8);
  }
}

.not-found__code {
  font-family: var(--app-font-mono);
  font-size: clamp(5rem, 18vw, 11rem);
  font-weight: 300;
  line-height: 0.8;
  letter-spacing: -0.06em;
  font-variant-numeric: tabular-nums;
  color: transparent;
  -webkit-text-stroke: 1.5px color-mix(in srgb, rgb(var(--v-theme-secondary)) 70%, transparent);
  animation: app-fade-in var(--app-duration-slow) var(--app-ease-standard) both;
}

.not-found__body {
  display: grid;
  justify-items: start;
  gap: var(--app-space-4);
  max-width: 60ch;
  padding-top: var(--app-space-5);
  border-top: var(--app-hairline);
  animation: app-fade-up var(--app-duration-slow) var(--app-ease-out) both;
}

.not-found__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: var(--app-space-2);
  font-family: var(--app-font-mono);
  font-size: 0.8125rem;
  color: rgb(var(--v-theme-accent));
}

.not-found__eyebrow-mark {
  width: 24px;
  height: 1px;
  background: currentColor;
}

.not-found__title {
  font-size: clamp(2rem, 1.4rem + 2.6vw, 3.25rem);
  font-weight: 650;
  line-height: 1.02;
  letter-spacing: -0.03em;
}

.not-found__lede {
  font-size: 1.0625rem;
  line-height: 1.6;
  color: rgb(var(--v-theme-on-surface-variant));
}

.not-found__path {
  padding: 0.1em 0.4em;
  border: var(--app-hairline);
  border-radius: var(--app-radius-xs);
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  font-size: 0.9em;
  word-break: break-all;
}

.not-found__actions {
  padding-top: var(--app-space-2);
}
</style>
