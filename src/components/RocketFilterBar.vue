<template>
  <v-card
    class="pa-4 mb-6"
    rounded="lg"
    variant="outlined"
  >
    <v-row
      align="center"
      dense
    >
      <v-col
        cols="12"
        md="4"
        sm="12"
      >
        <v-text-field
          clearable
          data-testid="filter-search"
          density="compact"
          hide-details
          label="Search rockets"
          :model-value="filters.search"
          placeholder="Name, family, or description..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          @update:model-value="emit('update:filters', { search: $event ?? '' })"
        />
      </v-col>

      <v-col
        cols="12"
        md="3"
        sm="6"
      >
        <v-select
          data-testid="filter-family"
          density="compact"
          hide-details
          :items="familyItems"
          label="Family"
          :model-value="filters.family"
          variant="outlined"
          @update:model-value="emit('update:filters', { family: $event ?? 'all' })"
        />
      </v-col>

      <v-col
        cols="12"
        md="2"
        sm="6"
      >
        <v-select
          data-testid="filter-status"
          density="compact"
          hide-details
          :items="statusItems"
          label="Status"
          :model-value="filters.status"
          variant="outlined"
          @update:model-value="emit('update:filters', { status: $event ?? 'all' })"
        />
      </v-col>

      <v-col
        class="d-flex align-center justify-space-between flex-wrap ga-2"
        cols="12"
        md="3"
        sm="12"
      >
        <v-switch
          color="primary"
          data-testid="filter-reusable"
          density="compact"
          hide-details
          label="Reusable only"
          :model-value="filters.reusableOnly"
          @update:model-value="emit('update:filters', { reusableOnly: Boolean($event) })"
        />

        <v-btn
          color="primary"
          data-testid="add-rocket-button"
          prepend-icon="mdi-plus"
          variant="flat"
          @click="emit('add-rocket')"
        >
          Add Rocket
        </v-btn>
      </v-col>
    </v-row>

    <div class="d-flex align-center justify-space-between flex-wrap ga-2 mt-3 pt-2 border-t">
      <span
        class="text-caption text-medium-emphasis"
        data-testid="results-summary"
      >
        Showing {{ filteredCount }} of {{ totalCount }} rockets
      </span>

      <v-btn
        v-if="hasActiveFilters"
        data-testid="reset-filters-button"
        prepend-icon="mdi-filter-off-outline"
        size="small"
        variant="text"
        @click="emit('reset')"
      >
        Reset filters
      </v-btn>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { RocketFilters, RocketStatusFilter } from '@/types/rocket'

const props = defineProps<{
  filters: RocketFilters
  families: string[]
  filteredCount: number
  totalCount: number
  hasActiveFilters: boolean
}>()

const emit = defineEmits<{
  'update:filters': [partial: Partial<RocketFilters>]
  reset: []
  'add-rocket': []
}>()

const familyItems = computed(() => [
  { title: 'All Families', value: 'all' },
  ...props.families.map(family => ({ title: family, value: family })),
])

const statusItems: Array<{ title: string, value: RocketStatusFilter }> = [
  { title: 'All Statuses', value: 'all' },
  { title: 'Active', value: 'active' },
  { title: 'Retired', value: 'retired' },
]
</script>
