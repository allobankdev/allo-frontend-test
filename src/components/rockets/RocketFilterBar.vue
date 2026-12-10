<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRocketStore } from '@/stores/rocketStore'
import type { ReusableFilter, StatusFilter } from '@/types/rocket'

const store = useRocketStore()
const {
  searchQuery,
  manufacturerFilter,
  reusableFilter,
  statusFilter,
  familyFilter,
} = storeToRefs(store)

const manufacturerOptions = computed(() => [
  { title: 'All manufacturers', value: 'ALL' },
  ...store.availableManufacturers.map(name => ({ title: name, value: name })),
])

const familyOptions = computed(() => [
  { title: 'All families', value: 'ALL' },
  ...store.availableFamilies.map(name => ({ title: name, value: name })),
])

const reusableOptions: { title: string, value: ReusableFilter }[] = [
  { title: 'All', value: 'all' },
  { title: 'Reusable', value: 'reusable' },
  { title: 'Expendable', value: 'expendable' },
]

const statusOptions: { title: string, value: StatusFilter }[] = [
  { title: 'All', value: 'all' },
  { title: 'Active', value: 'active' },
  { title: 'Retired', value: 'retired' },
  { title: 'Unknown', value: 'unknown' },
]
</script>

<template>
  <section
    class="filter-bar"
    aria-label="Rocket filters"
  >
    <v-row
      align="center"
      dense
    >
      <v-col
        cols="12"
        md="4"
      >
        <v-text-field
          v-model="searchQuery"
          class="filter-field"
          clearable
          density="comfortable"
          hide-details
          label="Search"
          placeholder="Name, description, family, manufacturer"
          prepend-inner-icon="mdi-magnify"
          variant="underlined"
        />
      </v-col>

      <v-col
        cols="6"
        md="2"
      >
        <v-select
          v-model="manufacturerFilter"
          class="filter-field"
          density="comfortable"
          hide-details
          item-title="title"
          item-value="value"
          :items="manufacturerOptions"
          label="Manufacturer"
          variant="underlined"
        />
      </v-col>

      <v-col
        cols="6"
        md="2"
      >
        <v-select
          v-model="reusableFilter"
          class="filter-field"
          density="comfortable"
          hide-details
          item-title="title"
          item-value="value"
          :items="reusableOptions"
          label="Reusable"
          variant="underlined"
        />
      </v-col>

      <v-col
        cols="6"
        md="2"
      >
        <v-select
          v-model="statusFilter"
          class="filter-field"
          density="comfortable"
          hide-details
          item-title="title"
          item-value="value"
          :items="statusOptions"
          label="Status"
          variant="underlined"
        />
      </v-col>

      <v-col
        cols="6"
        md="2"
      >
        <v-select
          v-model="familyFilter"
          class="filter-field"
          density="comfortable"
          hide-details
          item-title="title"
          item-value="value"
          :items="familyOptions"
          label="Families"
          variant="underlined"
        />
      </v-col>
    </v-row>

    <div class="d-flex justify-end mt-2">
      <v-btn
        size="small"
        variant="text"
        @click="store.resetFilters()"
      >
        Reset filters
      </v-btn>
    </div>
  </section>
</template>

<style scoped>
.filter-bar {
  padding: 12px 0 8px;
  margin-bottom: 24px;
  border-top: 1px solid #e5e5e5;
  border-bottom: 1px solid #e5e5e5;
}

.filter-bar :deep(.v-label) {
  font-size: 0.6875rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
</style>
