<template>
  <v-row
    align="center"
    dense
  >
    <v-col
      cols="12"
      md="6"
    >
      <v-text-field
        v-model="searchInput"
        aria-label="Search rockets"
        density="comfortable"
        hide-details
        placeholder="Search by name or description"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        clearable
        @click:clear="commitSearch('')"
      />
    </v-col>

    <v-col
      cols="6"
      md="3"
    >
      <v-select
        v-model="sort"
        :items="sortOptions"
        density="comfortable"
        hide-details
        label="Sort by"
        variant="outlined"
      />
    </v-col>

    <v-col
      cols="6"
      md="3"
    >
      <v-select
        v-model="status"
        :items="ROCKET_STATUS_OPTIONS"
        density="comfortable"
        hide-details
        label="Status"
        placeholder="All statuses"
        variant="outlined"
        clearable
        persistent-placeholder
      />
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, ref, watch } from 'vue'
  import { ROCKET_STATUS_OPTIONS } from '@/utils/rocketStatus'
  import type { RocketSort, RocketStatus } from '@/types/rocket'

  const SEARCH_DEBOUNCE_MS = 300

  const search = defineModel<string>('search', { required: true })
  const status = defineModel<RocketStatus | null>('status', { required: true })
  const sort = defineModel<RocketSort>('sort', { required: true })

  const sortOptions: { title: string, value: RocketSort }[] = [
    { title: 'Default', value: 'default' },
    { title: 'Name (A–Z)', value: 'name' },
    { title: 'First flight (oldest)', value: 'firstFlight' },
    { title: 'First flight (newest)', value: 'firstFlightDesc' },
  ]

  // Typing updates `searchInput` right away; the store only gets the value
  // after the user pauses, so the list does not re-render on every key.
  const searchInput = ref<string | null>(search.value)
  let debounceTimer: ReturnType<typeof setTimeout> | undefined

  function commitSearch (value: string) {
    clearTimeout(debounceTimer)
    search.value = value
  }

  watch(searchInput, value => {
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => commitSearch(value ?? ''), SEARCH_DEBOUNCE_MS)
  })

  // Keep the box in sync when the filter changes elsewhere (e.g. "Clear filters").
  watch(search, value => {
    if ((searchInput.value ?? '') !== value) searchInput.value = value
  })

  // Lifecycle: a pending timer must not fire after the component is gone.
  onBeforeUnmount(() => clearTimeout(debounceTimer))
</script>
