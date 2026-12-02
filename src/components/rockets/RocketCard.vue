<template>
  <component
    :is="pending ? 'div' : RouterLink"
    v-bind="linkAttrs"
    class="rocket-card"
    :class="{
      'rocket-card--pending': pending,
      'rocket-card--local': isLocal,
    }"
    :data-rocket-id="rocket.id"
    @pointerenter="schedulePrefetch"
    @pointerleave="cancelPrefetch"
    @focus="schedulePrefetch"
    @blur="cancelPrefetch"
  >
    <div class="rocket-card__media">
      <RocketImage
        :src="rocket.imageUrl"
        :alt="rocket.name"
        :aspect-ratio="4 / 3"
        :eager="eager"
        :view-transition-name="pending ? undefined : morph.image.value"
      />
      <div
        v-if="pending || isLocal"
        class="rocket-card__badges"
      >
        <span
          v-if="pending"
          class="rocket-card__badge rocket-card__badge--saving"
        >
          <span
            class="rocket-card__saving-dot"
            aria-hidden="true"
          />
          Saving
        </span>
        <span
          v-else
          class="rocket-card__badge"
        >Added by you</span>
      </div>
    </div>

    <div class="rocket-card__body">
      <p class="rocket-card__eyebrow">
        {{ eyebrow }}
      </p>
      <h3
        class="rocket-card__name"
        :style="!pending && morph.name.value ? { viewTransitionName: morph.name.value, viewTransitionClass: 'rocket-title' } : undefined"
      >
        {{ rocket.name }}
      </h3>
      <p
        class="rocket-card__description"
        :class="{ 'rocket-card__description--fallback': !rocket.description }"
      >
        {{ rocket.description ?? FALLBACK_COPY.description }}
      </p>

      <dl class="rocket-card__meta">
        <div class="rocket-card__meta-item">
          <dt>First flight</dt>
          <dd :class="{ 'is-missing': firstFlightYear === null }">
            {{ firstFlightYear ?? FALLBACK_COPY.firstFlight }}
          </dd>
        </div>
        <div class="rocket-card__meta-item">
          <dt>Cost</dt>
          <dd :class="{ 'is-missing': rocket.costUsd === null }">
            {{ formatUsdCompact(rocket.costUsd) }}
          </dd>
        </div>
        <div class="rocket-card__meta-item">
          <dt>Status</dt>
          <dd class="rocket-card__status">
            <span
              class="rocket-card__status-dot"
              :class="`rocket-card__status-dot--${statusTone}`"
              aria-hidden="true"
            />
            {{ statusLabel }}
          </dd>
        </div>
      </dl>
    </div>
  </component>
</template>

<script setup lang="ts">
  import { useQueryClient } from '@tanstack/vue-query'
  import { computed, onBeforeUnmount } from 'vue'
  import { type RouteLocationRaw, RouterLink } from 'vue-router'
  import type { Rocket } from '@/features/rockets/model'
  import { prefetchRocket } from '@/features/rockets/queries'
  import { FALLBACK_COPY, formatUsdCompact, yearOf } from '@/lib/format'
  import { useMorphNames } from '@/router/view-transitions'
  import RocketImage from './RocketImage.vue'

  const props = withDefaults(defineProps<{
    rocket: Rocket
    /** Load the image eagerly (first row, above the fold). */
    eager?: boolean
  }>(), {
    eager: false,
  })

  /** Hover intent delay before warming the detail cache. */
  const PREFETCH_DELAY_MS = 120

  const queryClient = useQueryClient()

  const pending = computed(() => props.rocket.pending === true)
  const isLocal = computed(() => props.rocket.source === 'local')
  /** Shared element names, only on the card being opened or returned to. */
  const morph = useMorphNames(() => props.rocket.id)

  /** Typed route to the detail page. */
  const to = computed<RouteLocationRaw>(() => ({ name: '/rockets/[id]', params: { id: props.rocket.id } }))

  const linkAttrs = computed(() =>
    pending.value
      ? { 'aria-disabled': 'true', 'aria-busy': 'true', 'aria-label': `${props.rocket.name}, saving` }
      : { to: to.value },
  )

  const cleanVariant = computed(() => {
    const variant = props.rocket.variant?.trim()
    return variant && !/^n\/?a$/i.test(variant) ? variant : null
  })

  const eyebrow = computed(() => {
    const parts = [props.rocket.family, cleanVariant.value].filter(Boolean)
    if (parts.length > 0) return parts.join(' / ')
    return isLocal.value ? 'Custom vehicle' : 'Unclassified'
  })

  const firstFlightYear = computed(() => yearOf(props.rocket.firstFlight))

  const statusTone = computed(() => {
    if (props.rocket.active === true) return 'active'
    if (props.rocket.active === false) return 'retired'
    return 'unknown'
  })

  const statusLabel = computed(() => ({
    active: 'Active',
    retired: 'Retired',
    unknown: 'Unknown',
  })[statusTone.value])

  let prefetchTimer: ReturnType<typeof setTimeout> | undefined

  function schedulePrefetch () {
    if (pending.value || isLocal.value) return
    cancelPrefetch()
    prefetchTimer = setTimeout(() => {
      void prefetchRocket(props.rocket.id, queryClient)
    }, PREFETCH_DELAY_MS)
  }

  function cancelPrefetch () {
    if (prefetchTimer !== undefined) clearTimeout(prefetchTimer)
    prefetchTimer = undefined
  }

  onBeforeUnmount(cancelPrefetch)
</script>

<style scoped>
.rocket-card {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border: var(--app-hairline);
  border-radius: var(--app-radius-lg);
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  text-decoration: none;
  outline: none;
  transition:
    transform var(--app-duration-base) var(--app-ease-out),
    border-color var(--app-duration-base) var(--app-ease-standard),
    box-shadow var(--app-duration-base) var(--app-ease-standard);
}

a.rocket-card:hover {
  transform: translateY(-2px);
  border-color: color-mix(in srgb, rgb(var(--v-theme-secondary)) 45%, transparent);
  box-shadow:
    var(--app-shadow-float),
    0 0 32px -14px rgb(var(--v-theme-secondary));
}

a.rocket-card:active {
  transform: scale(0.98);
  transition-duration: var(--app-duration-instant);
}

a.rocket-card:focus-visible {
  border-color: rgb(var(--v-theme-secondary));
  box-shadow:
    0 0 0 var(--app-focus-ring-offset) rgb(var(--v-theme-background)),
    0 0 0 calc(var(--app-focus-ring-offset) + var(--app-focus-ring-width)) var(--app-focus-ring-color);
}

.rocket-card__media {
  position: relative;
  border-bottom: var(--app-hairline);
}

/* Photos sink into the card, so mismatched backdrops read as one set. */
.rocket-card__media::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: 45%;
  background: linear-gradient(transparent, color-mix(in srgb, rgb(var(--v-theme-surface)) 80%, transparent));
  pointer-events: none;
}

.rocket-card__media :deep(.rocket-image__img) {
  transition:
    opacity var(--app-duration-slow) var(--app-ease-standard),
    transform var(--app-duration-slow) var(--app-ease-out),
    filter var(--app-duration-slow) var(--app-ease-standard);
}

a.rocket-card:hover .rocket-card__media :deep(.rocket-image--loaded .rocket-image__img) {
  transform: scale(1.03);
}

.rocket-card__badges {
  position: absolute;
  top: var(--app-space-3);
  left: var(--app-space-3);
  display: flex;
  gap: var(--app-space-2);
}

.rocket-card__badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border: var(--app-hairline);
  border-radius: var(--app-radius-pill);
  background: color-mix(in srgb, rgb(var(--v-theme-surface)) 92%, transparent);
  backdrop-filter: blur(6px);
  font-family: var(--app-font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  color: rgb(var(--v-theme-on-surface));
}

.rocket-card__badge--saving {
  color: rgb(var(--v-theme-accent));
  border-color: color-mix(in srgb, rgb(var(--v-theme-accent)) 40%, transparent);
}

.rocket-card__saving-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  animation: rocket-card-blink 1s var(--app-ease-standard) infinite alternate;
}

.rocket-card--pending {
  cursor: progress;
  border-color: color-mix(in srgb, rgb(var(--v-theme-accent)) 50%, transparent);
  animation: app-pulse-ring 1.6s var(--app-ease-standard) infinite;
}

.rocket-card--pending .rocket-card__body {
  opacity: 0.72;
}

.rocket-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--app-space-2);
  padding: var(--app-space-4) var(--app-space-4) var(--app-space-4);
}

.rocket-card__eyebrow {
  font-family: var(--app-font-mono);
  font-size: 0.75rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rocket-card__name {
  max-width: 100%;
  overflow-wrap: anywhere;
  font-size: 1.25rem;
  line-height: 1.2;
  width: fit-content;
  transition: color var(--app-duration-fast) var(--app-ease-standard);
}

a.rocket-card:hover .rocket-card__name {
  color: rgb(var(--v-theme-secondary));
}

.rocket-card__description {
  overflow-wrap: anywhere;
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  font-size: 0.875rem;
  line-height: 1.5;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rocket-card__description--fallback {
  font-style: italic;
}

.rocket-card__meta {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--app-space-2);
  margin-top: auto;
  padding-top: var(--app-space-3);
  border-top: var(--app-hairline);
}

.rocket-card__meta-item {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.rocket-card__meta dt {
  font-size: 0.75rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rocket-card__meta dd {
  margin: 0;
  overflow: hidden;
  font-family: var(--app-font-mono);
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rocket-card__meta dd.is-missing {
  /* Full fallback copy, wrapped, instead of an ellipsis that hides what is missing. */
  font-family: var(--app-font-body);
  font-size: 0.75rem;
  line-height: 1.3;
  white-space: normal;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rocket-card__status {
  display: flex;
  align-items: center;
  gap: 6px;
}

.rocket-card__status-dot {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgb(var(--v-theme-on-surface-variant));
}

.rocket-card__status-dot--active {
  background: rgb(var(--v-theme-success));
  box-shadow: 0 0 0 3px color-mix(in srgb, rgb(var(--v-theme-success)) 20%, transparent);
}

.rocket-card__status-dot--unknown {
  background: transparent;
  border: 1px solid rgb(var(--v-theme-on-surface-variant));
}

@keyframes rocket-card-blink {
  from { opacity: 0.35; }
  to { opacity: 1; }
}
</style>
