<template>
  <v-card
    class="pa-4 mb-6"
    rounded="lg"
    variant="tonal"
  >
    <v-row
      align="center"
      dense
    >
      <v-col
        cols="12"
        md="5"
      >
        <v-text-field
          clearable
          density="comfortable"
          hide-details
          label="Search rockets"
          :model-value="searchQuery"
          placeholder="Name, description, family, or country..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          @update:model-value="$emit('update:searchQuery', $event ?? '')"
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
          :model-value="statusFilter"
          variant="outlined"
          @update:model-value="$emit('update:statusFilter', $event)"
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
          :items="reusableOptions"
          label="Reusability"
          :model-value="reusableFilter"
          variant="outlined"
          @update:model-value="$emit('update:reusableFilter', $event)"
        />
      </v-col>

      <v-col
        class="d-flex justify-md-end"
        cols="12"
        md="1"
      >
        <v-btn
          block
          :disabled="!hasActiveFilters"
          variant="text"
          @click="$emit('reset')"
        >
          Reset
        </v-btn>
      </v-col>
    </v-row>

    <div class="d-flex align-center justify-space-between mt-3 text-caption text-medium-emphasis">
      <span>Showing {{ filteredCount }} of {{ totalCount }} rockets</span>
      <span v-if="hasActiveFilters">Filters active</span>
    </div>
  </v-card>
</template>

<script lang="ts" setup>
  import type { RocketReusableFilter, RocketStatusFilter } from '@/types/rocket'

  defineProps<{
    searchQuery: string
    statusFilter: RocketStatusFilter
    reusableFilter: RocketReusableFilter
    totalCount: number
    filteredCount: number
    hasActiveFilters: boolean
  }>()

  defineEmits<{
    'update:searchQuery': [value: string]
    'update:statusFilter': [value: RocketStatusFilter]
    'update:reusableFilter': [value: RocketReusableFilter]
    reset: []
  }>()

  const statusOptions: Array<{ title: string, value: RocketStatusFilter }> = [
    { title: 'All statuses', value: 'all' },
    { title: 'Active only', value: 'active' },
    { title: 'Retired / Inactive', value: 'inactive' },
  ]

  const reusableOptions: Array<{ title: string, value: RocketReusableFilter }> = [
    { title: 'All types', value: 'all' },
    { title: 'Reusable', value: 'reusable' },
    { title: 'Expendable', value: 'expendable' },
  ]
</script>
