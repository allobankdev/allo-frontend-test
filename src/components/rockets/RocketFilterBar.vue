<template>
  <v-row dense>
    <v-col cols="12" md="5">
      <v-text-field
        v-model="search"
        aria-label="Search rockets"
        clearable
        density="comfortable"
        hide-details
        placeholder="Search by name, description or family"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
      />
    </v-col>
    <v-col cols="6" md="2" sm="4">
      <v-select
        clearable
        density="comfortable"
        hide-details
        :items="families"
        label="Family"
        :model-value="filters.family"
        variant="outlined"
        @update:model-value="emit('update', { family: $event ?? null })"
      />
    </v-col>
    <v-col cols="6" md="2" sm="4">
      <v-select
        density="comfortable"
        hide-details
        :items="STATUS_ITEMS"
        label="Status"
        :model-value="filters.status"
        variant="outlined"
        @update:model-value="emit('update', { status: $event })"
      />
    </v-col>
    <v-col cols="12" md="3" sm="4">
      <v-select
        density="comfortable"
        hide-details
        :items="SORT_ITEMS"
        label="Sort by"
        :model-value="filters.sort"
        variant="outlined"
        @update:model-value="emit('update', { sort: $event })"
      />
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
/**
 * RocketFilterBar holds the list controls: search, family, status and sort.
 * It does not filter anything itself; it emits the changed values.
 * The search box waits until the user stops typing before it emits.
 *
 * @example
 * <RocketFilterBar :filters="filters" :families="families" @update="updateFilters" />
 */
import { onBeforeUnmount, ref, watch } from 'vue'
import type { RocketFilters, RocketSort, RocketStatusFilter } from '@/utils/rocketFilters'

const SEARCH_DELAY_MS = 300

const STATUS_ITEMS: { title: string; value: RocketStatusFilter }[] = [
  { title: 'All', value: 'all' },
  { title: 'Active', value: 'active' },
  { title: 'Retired', value: 'retired' },
]

const SORT_ITEMS: { title: string; value: RocketSort }[] = [
  { title: 'Name (A to Z)', value: 'name' },
  { title: 'First flight (newest)', value: 'newest' },
  { title: 'First flight (oldest)', value: 'oldest' },
]

const props = defineProps<{
  filters: RocketFilters
  families: string[]
}>()

const emit = defineEmits<{ update: [changes: Partial<RocketFilters>] }>()

const search = ref<string | null>(props.filters.search)
let timer: ReturnType<typeof setTimeout> | undefined

watch(search, value => {
  clearTimeout(timer)
  timer = setTimeout(() => emit('update', { search: value ?? '' }), SEARCH_DELAY_MS)
})

// Follow outside changes (clear filters, back button), but keep the text the user is typing.
watch(
  () => props.filters.search,
  value => {
    if (value !== (search.value ?? '').trim()) search.value = value
  },
)

onBeforeUnmount(() => clearTimeout(timer))
</script>
