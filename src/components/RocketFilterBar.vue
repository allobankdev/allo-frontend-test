<template>
  <v-card
    border
    class="pa-4 mb-6"
    rounded="xl"
    variant="flat"
  >
    <v-row
      align="center"
      dense
    >
      <v-col
        cols="12"
        md="6"
      >
        <v-text-field
          clearable
          density="comfortable"
          hide-details
          label="Search rockets"
          :model-value="search"
          placeholder="Search by name, description, or country..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          @update:model-value="emit('update:search', $event ?? '')"
        />
      </v-col>

      <v-col
        cols="12"
        md="3"
        sm="6"
      >
        <v-select
          density="comfortable"
          hide-details
          :items="familyOptions"
          label="Family"
          :model-value="family"
          prepend-inner-icon="mdi-shape-outline"
          variant="outlined"
          @update:model-value="emit('update:family', $event ?? 'all')"
        />
      </v-col>

      <v-col
        cols="12"
        md="3"
        sm="6"
      >
        <v-select
          density="comfortable"
          hide-details
          :items="statusOptions"
          label="Status"
          :model-value="status"
          prepend-inner-icon="mdi-check-decagram-outline"
          variant="outlined"
          @update:model-value="emit('update:status', ($event as RocketStatusFilter) ?? 'all')"
        />
      </v-col>
    </v-row>

    <div class="d-flex flex-wrap align-center justify-space-between ga-2 mt-3 pt-1">
      <span class="text-caption text-medium-emphasis">
        Showing <strong>{{ filteredCount }}</strong> of <strong>{{ totalCount }}</strong>
        {{ totalCount === 1 ? 'rocket' : 'rockets' }}
      </span>

      <v-btn
        v-if="hasActiveFilters"
        color="primary"
        density="compact"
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
  import type { RocketStatusFilter } from '@/types/rocket'

  interface Props {
    search: string
    family: string
    status: RocketStatusFilter
    families: string[]
    filteredCount: number
    totalCount: number
    hasActiveFilters: boolean
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    'update:search': [value: string]
    'update:family': [value: string]
    'update:status': [value: RocketStatusFilter]
    reset: []
  }>()

  const familyOptions = computed(() => [
    { title: 'All Families', value: 'all' },
    ...props.families.map(item => ({ title: item, value: item })),
  ])

  const statusOptions: Array<{ title: string; value: RocketStatusFilter }> = [
    { title: 'All Statuses', value: 'all' },
    { title: 'Active', value: 'active' },
    { title: 'Retired', value: 'inactive' },
  ]
</script>
