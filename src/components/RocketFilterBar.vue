<script setup lang="ts">
import { computed } from 'vue'

export type CostFilterOption = 'all' | 'has_cost' | 'missing_cost'

const props = defineProps<{
  search: string
  costFilter: CostFilterOption
}>()

const emit = defineEmits<{
  'update:search': [value: string]
  'update:costFilter': [value: CostFilterOption]
}>()

const costOptions: { title: string; value: CostFilterOption }[] = [
  { title: 'All Rockets', value: 'all' },
  { title: 'Has Launch Cost', value: 'has_cost' },
  { title: 'Missing Launch Cost', value: 'missing_cost' },
]

const hasActiveFilter = computed(
  () => Boolean(props.search.trim()) || props.costFilter !== 'all'
)

function resetFilters() {
  emit('update:search', '')
  emit('update:costFilter', 'all')
}
</script>

<template>
  <v-sheet
    rounded="xl"
    class="filter-bar pa-3 pa-sm-4 mb-5 bg-white"
  >
    <v-row
      align="center"
      dense
    >
      <v-col
        cols="12"
        sm="6"
        md="7"
        lg="8"
      >
        <v-text-field
          :model-value="search"
          placeholder="Search rockets by name or description..."
          prepend-inner-icon="mdi-magnify"
          variant="solo-filled"
          flat
          bg-color="#f1f5f9"
          rounded="pill"
          density="comfortable"
          clearable
          hide-details
          @update:model-value="emit('update:search', $event ?? '')"
        />
      </v-col>

      <v-col
        cols="12"
        sm="6"
        md="5"
        lg="4"
        class="d-flex flex-column flex-sm-row ga-2"
      >
        <v-select
          :model-value="costFilter"
          :items="costOptions"
          item-title="title"
          item-value="value"
          prepend-inner-icon="mdi-filter-variant"
          variant="solo-filled"
          flat
          bg-color="#f1f5f9"
          rounded="pill"
          density="comfortable"
          hide-details
          class="flex-grow-1"
          @update:model-value="emit('update:costFilter', $event)"
        />

        <v-btn
          v-if="hasActiveFilter"
          variant="tonal"
          color="secondary"
          rounded="pill"
          prepend-icon="mdi-close-circle-outline"
          height="48"
          class="text-none flex-shrink-0"
          @click="resetFilters"
        >
          Reset
        </v-btn>
      </v-col>
    </v-row>
  </v-sheet>
</template>

<style scoped>
.filter-bar {
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
}
</style>
