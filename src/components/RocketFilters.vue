<template>
  <v-row dense>
    <v-col
      cols="12"
      md="6"
    >
      <v-text-field
        v-model="filters.search"
        label="Search rockets"
        placeholder="Name or description"
        prepend-inner-icon="mdi-magnify"
        density="comfortable"
        variant="outlined"
        hide-details
        clearable
        @click:clear="filters.search = ''"
      />
    </v-col>
    <v-col
      cols="12"
      sm="6"
      md="3"
    >
      <v-select
        v-model="filters.family"
        :items="families"
        label="Family"
        density="comfortable"
        variant="outlined"
        hide-details
        clearable
      />
    </v-col>
    <v-col
      cols="12"
      sm="6"
      md="3"
    >
      <v-select
        v-model="filters.status"
        :items="STATUS_OPTIONS"
        label="Status"
        density="comfortable"
        variant="outlined"
        hide-details
      />
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
  import type { RocketFilters, RocketStatusFilter } from '@/types/rocket'

  defineProps<{
    families: string[]
  }>()

  const filters = defineModel<RocketFilters>({ required: true })

  const STATUS_OPTIONS: { title: string, value: RocketStatusFilter }[] = [
    { title: 'All', value: 'all' },
    { title: 'Active', value: 'active' },
    { title: 'Inactive', value: 'inactive' },
  ]
</script>
