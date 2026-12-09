<template>
  <div class="mb-6">
    <v-row
      align="center"
      dense
    >
      <v-col
        cols="12"
        md="6"
        sm="7"
      >
        <v-text-field
          clearable
          density="comfortable"
          hide-details
          label="Search rockets by name or description"
          :model-value="search"
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          @update:model-value="emit('update:search', $event ?? '')"
        />
      </v-col>

      <v-col
        cols="12"
        md="3"
        sm="5"
      >
        <v-select
          clearable
          density="comfortable"
          hide-details
          :items="countries"
          label="Country"
          :model-value="country"
          prepend-inner-icon="mdi-earth"
          variant="outlined"
          @update:model-value="emit('update:country', $event ?? null)"
        />
      </v-col>

      <v-col
        class="d-flex justify-md-end"
        cols="12"
        md="3"
      >
        <v-btn
          block
          color="primary"
          height="48"
          prepend-icon="mdi-plus"
          variant="flat"
          @click="emit('add')"
        >
          Add Rocket
        </v-btn>
      </v-col>
    </v-row>

    <div
      v-if="totalCount > 0"
      class="d-flex flex-wrap align-center justify-space-between ga-2 mt-3"
    >
      <span class="text-body-2 text-medium-emphasis">
        Showing {{ filteredCount }} of {{ totalCount }} rockets
      </span>

      <v-btn
        v-if="hasActiveFilters"
        density="compact"
        prepend-icon="mdi-filter-off-outline"
        size="small"
        variant="text"
        @click="emit('reset')"
      >
        Clear filters
      </v-btn>
    </div>
  </div>
</template>

<script lang="ts" setup>
defineProps<{
  search: string
  country: string | null
  countries: string[]
  filteredCount: number
  totalCount: number
  hasActiveFilters: boolean
}>()

const emit = defineEmits<{
  'update:search': [value: string]
  'update:country': [value: string | null]
  add: []
  reset: []
}>()
</script>
