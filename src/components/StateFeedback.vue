<script setup lang="ts">
defineProps<{
  loading?: boolean
  error?: string | null
  empty?: boolean
  emptyText?: string
  skeletonCount?: number
  showReset?: boolean
}>()

defineEmits<{
  retry: []
  reset: []
}>()
</script>

<template>
  <!-- Loading State -->
  <v-row v-if="loading && skeletonCount">
    <v-col
      v-for="n in skeletonCount"
      :key="n" 
      cols="12"
      sm="6"
      md="4"
    >
      <v-skeleton-loader
        type="image, article"
        rounded="lg"
        border
      />
    </v-col>
  </v-row>
  <div
    v-else-if="loading"
    class="d-flex flex-column align-center justify-center py-12"
  >
    <v-progress-circular
      indeterminate
      color="primary"
      size="48"
      class="mb-4"
    />
    <span class="text-body-1 text-medium-emphasis">Loading rocket data...</span>
  </div>
  <!-- Error State -->
  <v-alert
    v-else-if="error"
    type="error"
    variant="tonal"
    class="my-6"
    border="start"
  >
    <div class="d-flex flex-wrap align-center justify-space-between ga-4">
      <div>
        <div class="text-subtitle-1 font-weight-bold">
          Failed to load data
        </div>
        <div class="text-body-2">
          {{ error }}
        </div>
      </div>
      <v-btn
        color="error"
        variant="elevated"
        prepend-icon="mdi-refresh"
        @click="$emit('retry')"
      >
        Retry
      </v-btn>
      <v-btn
        v-if="showReset"
        color="primary"
        variant="outlined"
        prepend-icon="mdi-filter-remove-outline"
        @click="$emit('reset')"
      >
        Reset Filters
      </v-btn>
    </div>
  </v-alert>

  <!-- Empty State -->
  <v-sheet
    v-else-if="empty"
    rounded="lg"
    border
    class="d-flex flex-column align-center justify-center text-center py-12 px-4 my-6"
  >
    <v-icon
      icon="mdi-rocket-outline"
      size="56"
      color="medium-emphasis"
      class="mb-3"
    />
    <div class="text-h6 mb-1">
      No Rockets Found
    </div>
    <p class="text-body-2 text-medium-emphasis">
      {{ emptyText || 'Try adjusting your search keywords or filter criteria.' }}
    </p>
  </v-sheet>
</template>