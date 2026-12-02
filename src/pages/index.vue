<template>
  <div class="app-container rockets-page">
    <header
      class="hero"
      aria-labelledby="rockets-title"
    >
      <p class="hero__eyebrow">
        <span class="hero__eyebrow-mark" />
        Mission manifest
      </p>
      <h1
        id="rockets-title"
        class="hero__title"
      >
        SpaceX launch vehicles
      </h1>
      <div class="hero__aside">
        <OrbitArt class="hero__orbit" />
        <p class="hero__lede">
          Every launcher SpaceX has flown or is building, from Falcon 1 to Starship.
          Filter the manifest, share the exact view, or log a vehicle of your own.
        </p>
      </div>
      <div class="hero__row">
        <p
          class="hero__stats"
          aria-live="polite"
        >
          <template v-if="showSkeleton">
            Loading vehicles
          </template>
          <template v-else-if="boundaryStatus === 'error'">
            Manifest unavailable
          </template>
          <template v-else>
            <span class="hero__stat"><strong>{{ totals.vehicles }}</strong> {{ totals.vehicles === 1 ? 'vehicle' : 'vehicles' }}</span>
            <span
              class="hero__sep"
              aria-hidden="true"
            >·</span>
            <span class="hero__stat"><strong>{{ totals.active }}</strong> active</span>
            <template v-if="totals.local > 0">
              <span
                class="hero__sep"
                aria-hidden="true"
              >·</span>
              <span class="hero__stat"><strong>{{ totals.local }}</strong> added by you</span>
            </template>
          </template>
        </p>
        <div class="hero__actions">
          <v-btn
            color="primary"
            variant="flat"
            class="hero__add"
            @click="createOpen = true"
          >
            <template #prepend>
              <AppIcon
                :icon="mdiPlus"
                motion="spin"
              />
            </template>
            Add rocket
          </v-btn>
        </div>
      </div>
    </header>

    <RocketFilters
      :controller="filterController"
      :loading="showSkeleton"
      :families="families"
      :result-count="visibleRockets.length"
    />

    <div class="rockets-page__status">
      <ActiveFilterChips
        :controller="filterController"
        :families="families"
      />
      <p
        class="rockets-page__count"
        aria-live="polite"
        role="status"
      >
        {{ resultLabel }}
      </p>
    </div>

    <h2 class="visually-hidden">
      Results
    </h2>

    <AsyncBoundary
      :status="boundaryStatus"
      :error="error"
      :is-empty="visibleRockets.length === 0"
      :is-retrying="isFetching"
      @retry="retry"
    >
      <template #loading>
        <RocketGrid loading />
      </template>
      <template #empty>
        <EmptyState
          :title="filterController.hasActive.value ? 'No rockets match these filters' : 'No rockets in the manifest'"
          :message="filterController.hasActive.value
            ? 'Try a broader search or remove a filter or two.'
            : 'The API returned no vehicles. Add one of your own to get started.'"
        >
          <template #actions>
            <v-btn
              v-if="filterController.hasActive.value"
              color="primary"
              variant="flat"
              @click="filterController.reset()"
            >
              Clear filters
            </v-btn>
            <v-btn
              v-else
              color="primary"
              variant="flat"
              @click="createOpen = true"
            >
              <template #prepend>
                <AppIcon
                  :icon="mdiPlus"
                  motion="spin"
                />
              </template>
              Add rocket
            </v-btn>
          </template>
        </EmptyState>
      </template>
      <RocketGrid
        :rockets="visibleRockets"
        label="Rocket results"
      />
    </AsyncBoundary>

    <!-- Code split: the form (dialog, autocomplete, validation) loads on first open or when idle. -->
    <RocketCreateDialog
      v-if="dialogRequested"
      v-model="createOpen"
    />
  </div>
</template>

<script setup lang="ts">
  import { mdiPlus } from '@mdi/js'
  import { computed, defineAsyncComponent, onMounted, ref, watch } from 'vue'
  import { applyFilters, familyOptions } from '@/features/rockets/filters'
  import { useRocketsQuery } from '@/features/rockets/queries'
  import { useRocketFilters } from '@/features/rockets/useRocketFilters'
  import { useToast } from '@/composables/useToast'
  import OrbitArt from '@/components/illustrations/OrbitArt.vue'
  import ActiveFilterChips from '@/components/rockets/ActiveFilterChips.vue'
  import RocketFilters from '@/components/rockets/RocketFilters.vue'
  import RocketGrid from '@/components/rockets/RocketGrid.vue'
  import AsyncBoundary, { type AsyncStatus } from '@/components/states/AsyncBoundary.vue'
  import EmptyState from '@/components/states/EmptyState.vue'
  import AppIcon from '@/components/app/AppIcon.vue'

  definePage({
    meta: { title: 'Rockets' },
  })

  const loadCreateDialog = () => import('@/components/rockets/RocketCreateDialog.vue')
  const toast = useToast()
  const RocketCreateDialog = defineAsyncComponent({
    loader: loadCreateDialog,
    // Renders nothing: the toast below explains the failure.
    errorComponent: () => null,
    onError (_error, _retry, fail) {
      // Browsers cache a failed module import, so only a reload recovers.
      createOpen.value = false
      toast.show({
        tone: 'error',
        message: 'The form could not be loaded.',
        actionLabel: 'Reload',
        onAction: () => window.location.reload(),
      })
      fail()
    },
  })

  const createOpen = ref(false)
  /** Mount the dialog only once it is needed, so it stays out of the first render. */
  const dialogRequested = ref(false)
  watch(createOpen, open => {
    if (open) dialogRequested.value = true
  })

  // Warm the chunk once the page is idle, so the first open is instant.
  onMounted(() => {
    const idle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 1500))
    // A failed warm up (offline, page unloading) is fine: opening the form reports it.
    idle(() => void loadCreateDialog().catch(() => {}))
  })

  const { rockets, remote, status, error, isFetching, refetch } = useRocketsQuery()
  const filterController = useRocketFilters()

  const families = computed(() => familyOptions(rockets.value))
  const visibleRockets = computed(() => applyFilters(rockets.value, filterController.filters.value))

  /** Keep showing data we already have if a background refetch fails. */
  const boundaryStatus = computed<AsyncStatus>(() =>
    remote.data.value ? 'success' : status.value,
  )
  const showSkeleton = computed(() => boundaryStatus.value === 'pending')

  const totals = computed(() => ({
    vehicles: rockets.value.length,
    active: rockets.value.filter(rocket => rocket.active === true).length,
    local: rockets.value.filter(rocket => rocket.source === 'local').length,
  }))

  const resultLabel = computed(() => {
    if (boundaryStatus.value === 'pending') return 'Loading rockets'
    if (boundaryStatus.value === 'error') return 'Rockets could not be loaded'
    const shown = visibleRockets.value.length
    const total = rockets.value.length
    const noun = total === 1 ? 'rocket' : 'rockets'
    return shown === total ? `Showing all ${total} ${noun}` : `Showing ${shown} of ${total} ${noun}`
  })

  function retry () {
    void refetch()
  }
</script>

<style scoped>
.rockets-page {
  display: grid;
  /* Without this the column grows to its widest content and pushes off screen. */
  grid-template-columns: minmax(0, 1fr);
  gap: var(--app-space-5);
  padding-block: var(--app-space-6) var(--app-space-8);
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--app-space-4);
  padding-block: var(--app-space-4) var(--app-space-2);
}

/* Wide screens: editorial spread, headline left, lede set against its baseline on the right. */
@media (min-width: 960px) {
  .hero {
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    column-gap: var(--app-space-7);
    align-items: center;
  }

  .hero__eyebrow,
  .hero__row {
    grid-column: 1 / -1;
  }
}

.hero__aside {
  display: grid;
  gap: var(--app-space-4);
  min-width: 0;
}

.hero__orbit {
  justify-self: center;
  width: min(420px, 100%);
}

.hero__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: var(--app-space-2);
  font-family: var(--app-font-mono);
  font-size: 0.8125rem;
  color: rgb(var(--v-theme-accent));
}

.hero__eyebrow-mark {
  width: 24px;
  height: 1px;
  background: currentColor;
}

.hero__title {
  max-width: 14ch;
  font-size: clamp(min(2.5rem, 11vw), 5vw + 1rem, 4.25rem);
  font-weight: 650;
  line-height: 0.98;
  letter-spacing: -0.035em;
  animation: app-fade-up var(--app-duration-slow) var(--app-ease-out) both;
}

.hero__lede {
  max-width: 58ch;
  font-size: 1.0625rem;
  line-height: 1.55;
  color: rgb(var(--v-theme-on-surface-variant));
}

.hero__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--app-space-3) var(--app-space-5);
  padding-top: var(--app-space-4);
  border-top: var(--app-hairline);
}

.hero__stats {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--app-space-2);
  font-family: var(--app-font-mono);
  font-size: 0.875rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.hero__stat strong {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: rgb(var(--v-theme-on-surface));
}

.hero__sep {
  opacity: 0.6;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--app-space-2);
}

.hero__add {
  transition: transform var(--app-duration-instant) var(--app-ease-standard);
}

.hero__add:active {
  transform: scale(0.97);
}

.rockets-page__status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--app-space-3);
  min-height: 32px;
}

.rockets-page__count {
  /* Fixed box, text from its start: "Loading" -> "Showing 13 of 13" never moves (CLS). */
  min-width: min(22ch, 100%);
  margin-inline-start: auto;
  font-family: var(--app-font-mono);
  font-size: 0.8125rem;
  color: rgb(var(--v-theme-on-surface-variant));
}
</style>
