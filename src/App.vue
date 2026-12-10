<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRocketStore } from '@/stores/rocketStore'

const store = useRocketStore()
const { totalCount, listStatus, refreshError, lastFetchedAt } = storeToRefs(store)

const refreshTooltip = computed(() => {
  if (!lastFetchedAt.value) return 'Refresh data from API'
  const time = new Date(lastFetchedAt.value).toLocaleTimeString()
  return `Refresh data from API. Last updated ${time}`
})

const isLoading = computed(() => listStatus.value === 'loading')

function dismissRefreshError (open: boolean): void {
  if (!open) store.clearRefreshError()
}
</script>

<template>
  <v-app>
    <v-app-bar
      border="b"
      class="app-bar"
      color="surface"
      flat
      height="72"
    >
      <v-container
        class="d-flex align-center px-4"
        fluid
        style="max-width: 1280px"
      >
        <v-btn
          class="app-brand px-2 text-none"
          to="/"
          variant="text"
        >
          <span
            aria-hidden="true"
            class="app-brand__mark"
          />
          <span class="app-brand__name">SPACEX LAUNCHERS</span>
        </v-btn>

        <v-spacer />

        <span class="text-caption text-medium-emphasis mr-4 tabular-nums">
          {{ totalCount }} VEHICLES
        </span>

        <v-tooltip
          :text="refreshTooltip"
          location="bottom"
        >
          <template #activator="{ props: tooltipProps }">
            <v-btn
              v-bind="tooltipProps"
              aria-label="Refresh data from API"
              :disabled="isLoading"
              icon="mdi-refresh"
              :loading="isLoading"
              variant="text"
              @click="store.fetchRockets(true)"
            />
          </template>
        </v-tooltip>
      </v-container>
    </v-app-bar>

    <v-main class="bg-background">
      <router-view />
    </v-main>

    <v-snackbar
      color="error"
      :model-value="Boolean(refreshError)"
      timeout="6000"
      @update:model-value="dismissRefreshError"
    >
      {{ refreshError }}
    </v-snackbar>
  </v-app>
</template>

<style scoped>
.app-brand__mark {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 10px;
  background: #d5001c;
}

.app-brand__name {
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}
</style>

<style>
/* Fokus keyboard harus terlihat (R-32) dan affordance klik eksplisit (R-39). */
a:focus-visible,
button:focus-visible,
[role='button']:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

a[href],
button:not(:disabled),
[role='button'] {
  cursor: pointer;
}

button:disabled,
[aria-disabled='true'] {
  cursor: not-allowed;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
</style>
