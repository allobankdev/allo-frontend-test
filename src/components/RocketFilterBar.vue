<template>
  <v-card
    border
    class="mb-6 pa-4"
    elevation="0"
    rounded="lg"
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
          label="Search rockets by name, description, or country"
          :model-value="searchQuery"
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          @click:clear="emit('update:searchQuery', '')"
          @update:model-value="emit('update:searchQuery', $event ?? '')"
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
          :items="sortItems"
          label="Sort by"
          :model-value="sortBy"
          prepend-inner-icon="mdi-sort"
          variant="outlined"
          @update:model-value="emit('update:sortBy', $event)"
        />
      </v-col>

      <v-col
        class="d-flex align-center justify-md-end"
        cols="12"
        md="4"
        sm="6"
      >
        <v-btn
          color="primary"
          prepend-icon="mdi-plus"
          @click="emit('add-rocket')"
        >
          Add Rocket
        </v-btn>
      </v-col>

      <v-col
        class="d-flex align-center flex-wrap ga-4 pt-2"
        cols="12"
      >
        <v-chip-group
          mandatory
          :model-value="statusFilter"
          selected-class="text-primary"
          @update:model-value="emit('update:statusFilter', $event)"
        >
          <v-chip
            filter
            value="all"
            variant="outlined"
          >
            All
          </v-chip>
          <v-chip
            filter
            value="active"
            variant="outlined"
          >
            Active
          </v-chip>
          <v-chip
            filter
            value="retired"
            variant="outlined"
          >
            Retired
          </v-chip>
        </v-chip-group>

        <v-switch
          color="primary"
          density="compact"
          hide-details
          inset
          label="Known launch cost only"
          :model-value="knownCostOnly"
          @update:model-value="emit('update:knownCostOnly', Boolean($event))"
        />
      </v-col>
    </v-row>
  </v-card>
</template>

<script lang="ts" setup>
  import type { SortOption, StatusFilter } from '@/types/rocket'

  defineProps<{
    searchQuery: string
    statusFilter: StatusFilter
    knownCostOnly: boolean
    sortBy: SortOption
  }>()

  const emit = defineEmits<{
    'update:searchQuery': [value: string]
    'update:statusFilter': [value: StatusFilter]
    'update:knownCostOnly': [value: boolean]
    'update:sortBy': [value: SortOption]
    'add-rocket': []
  }>()

  const sortItems: Array<{ title: string, value: SortOption }> = [
    { title: 'Default order', value: 'default' },
    { title: 'Name (A–Z)', value: 'name-asc' },
    { title: 'Cost (Low–High)', value: 'cost-asc' },
    { title: 'First Flight (Newest)', value: 'flight-desc' },
  ]
</script>
