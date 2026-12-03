<template>
  <v-row
    align="center"
    dense
  >
    <v-col
      cols="12"
      md="8"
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
      cols="12"
      md="4"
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
  </v-row>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, ref, watch } from 'vue'
  import type { RocketSort } from '@/types/rocket'

  const SEARCH_DEBOUNCE_MS = 300

  const search = defineModel<string>('search', { required: true })
  const sort = defineModel<RocketSort>('sort', { required: true })

  const sortOptions: { title: string, value: RocketSort }[] = [
    { title: 'Default', value: 'default' },
    { title: 'Name (A–Z)', value: 'name' },
    { title: 'First flight (oldest to newest)', value: 'firstFlight' },
    { title: 'First flight (newest to oldest)', value: 'firstFlightDesc' },
    { title: 'Cost (highest to lowest)', value: 'costDesc' },
    { title: 'Cost (lowest to highest)', value: 'costAsc' },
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
