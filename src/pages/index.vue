<template>
  <v-container class="py-8" max-width="1200">
    <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold">SpaceX Rockets</h1>
        <p class="text-body-2 text-medium-emphasis">
          Explore SpaceX launch vehicle configurations, filter rockets, or add your own.
        </p>
      </div>

      <AddRocketDialog @add="addRocket" />
    </div>

    <v-card class="pa-4 mb-6" variant="outlined">
      <v-row align="center" dense>
        <v-col cols="12" md="7">
          <v-text-field
            v-model="searchQuery"
            label="Filter by rocket name or description"
            prepend-inner-icon="mdi-magnify"
            clearable
            hide-details
            variant="outlined"
            density="comfortable"
          />
        </v-col>
        <v-col cols="12" md="5">
          <v-select
            v-model="statusFilter"
            :items="filterOptions"
            item-title="label"
            item-value="value"
            label="Filter option"
            hide-details
            variant="outlined"
            density="comfortable"
          />
        </v-col>
      </v-row>
    </v-card>

    <div v-if="loading" class="d-flex flex-column align-center justify-center py-16">
      <v-progress-circular indeterminate color="primary" size="48" class="mb-4" />
      <p class="text-body-1 text-medium-emphasis">Loading SpaceX rockets...</p>
    </div>

    <v-alert
      v-else-if="error"
      type="error"
      variant="tonal"
      class="my-6"
    >
      <div class="d-flex flex-wrap align-center justify-space-between ga-4">
        <div>
          <div class="font-weight-bold">Failed to load rockets</div>
          <div class="text-body-2">{{ error }}</div>
        </div>
        <v-btn
          color="error"
          variant="flat"
          prepend-icon="mdi-refresh"
          @click="loadRockets(true)"
        >
          Retry
        </v-btn>
      </div>
    </v-alert>

    <template v-else>
      <div v-if="filteredRockets.length === 0" class="text-center py-12">
        <v-icon icon="mdi-rocket-outline" size="56" color="grey" class="mb-3" />
        <h2 class="text-h6 mb-1">No matching rockets found</h2>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Try adjusting your search keyword or filter option.
        </p>
        <v-btn variant="outlined" @click="resetFilters">Reset Filters</v-btn>
      </div>

      <v-row v-else>
        <v-col
          v-for="rocket in filteredRockets"
          :key="rocket.id"
          cols="12"
          sm="6"
          md="4"
        >
          <RocketCard :rocket="rocket" />
        </v-col>
      </v-row>
    </template>
  </v-container>
</template>

<script lang="ts" setup>
import { onMounted } from 'vue'
import AddRocketDialog from '@/components/AddRocketDialog.vue'
import RocketCard from '@/components/RocketCard.vue'
import { useRocketStore } from '@/composables/useRocketStore'

const {
  filteredRockets,
  loading,
  error,
  searchQuery,
  statusFilter,
  loadRockets,
  addRocket,
} = useRocketStore()

const filterOptions = [
  { label: 'All Rockets', value: 'ALL' },
  { label: 'With Image Only', value: 'WITH_IMAGE' },
  { label: 'Has First Flight Date', value: 'HAS_FIRST_FLIGHT' },
]

function resetFilters() {
  searchQuery.value = ''
  statusFilter.value = 'ALL'
}

onMounted(() => {
  loadRockets()
})
</script>