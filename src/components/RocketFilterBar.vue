<template>
  <v-card
    class="rounded-lg pa-4 mb-6"
    color="surface"
    variant="outlined"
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
          :model-value="searchQuery"
          clearable
          density="comfortable"
          hide-details
          label="Search rockets by name or description"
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
          :items="countryOptions"
          :model-value="selectedCountry"
          density="comfortable"
          hide-details
          label="Country"
          prepend-inner-icon="mdi-earth"
          variant="outlined"
          @update:model-value="$emit('update:selectedCountry', $event)"
        />
      </v-col>

      <v-col
        cols="12"
        md="3"
        sm="6"
      >
        <v-select
          :items="dataFilterOptions"
          :model-value="dataFilter"
          density="comfortable"
          hide-details
          label="Filter"
          prepend-inner-icon="mdi-filter-variant"
          variant="outlined"
          @update:model-value="$emit('update:dataFilter', $event)"
        />
      </v-col>

      <v-col
        class="d-flex justify-end"
        cols="12"
        md="1"
      >
        <v-btn
          :disabled="!hasActiveFilters"
          block
          color="secondary"
          variant="tonal"
          @click="$emit('reset')"
        >
          Reset
        </v-btn>
      </v-col>
    </v-row>
  </v-card>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import type { DataFilter } from '@/types/rocket'

  const props = defineProps<{
    searchQuery: string
    selectedCountry: string
    dataFilter: DataFilter
    availableCountries: string[]
    hasActiveFilters: boolean
  }>()

  defineEmits<{
    'update:searchQuery': [value: string]
    'update:selectedCountry': [value: string]
    'update:dataFilter': [value: DataFilter]
    reset: []
  }>()

  const countryOptions = computed(() => [
    { title: 'All Countries', value: 'ALL' },
    ...props.availableCountries.map(code => ({ title: code, value: code })),
  ])

  const dataFilterOptions: Array<{ title: string, value: DataFilter }> = [
    { title: 'All Rockets', value: 'all' },
    { title: 'With Launch Cost', value: 'has_cost' },
    { title: 'With First Flight', value: 'has_flight' },
    { title: 'Added Locally', value: 'custom_only' },
  ]
</script>
