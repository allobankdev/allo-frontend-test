<template>
  <div v-if="mode === 'loading-list'">
    <v-row>
      <v-col
        v-for="n in 6"
        :key="n"
        cols="12"
        lg="4"
        sm="6"
      >
        <v-skeleton-loader
          border
          class="rounded-lg"
          type="image, article"
        />
      </v-col>
    </v-row>
  </div>

  <div v-else-if="mode === 'loading-detail'">
    <v-skeleton-loader
      border
      class="rounded-lg"
      type="image, heading, paragraph, list-item-two-line"
    />
  </div>

  <v-alert
    v-else-if="mode === 'error'"
    border="start"
    class="my-6"
    icon="mdi-alert-circle-outline"
    rounded="lg"
    title="Failed to load data"
    type="error"
    variant="tonal"
  >
    <p class="mb-4">
      {{ message || 'Something went wrong while fetching rocket data.' }}
    </p>
    <v-btn
      color="error"
      prepend-icon="mdi-refresh"
      variant="flat"
      @click="emit('retry')"
    >
      Retry
    </v-btn>
  </v-alert>

  <v-card
    v-else-if="mode === 'empty'"
    border
    class="pa-10 text-center my-6"
    elevation="0"
    rounded="lg"
  >
    <v-icon
      class="mb-3"
      color="medium-emphasis"
      icon="mdi-rocket-off-outline"
      size="56"
    />
    <h3 class="text-h6 mb-2">
      No matching rockets found
    </h3>
    <p class="text-body-2 text-medium-emphasis mb-5">
      {{ message || 'Try adjusting your search query or status filter.' }}
    </p>
    <v-btn
      color="primary"
      prepend-icon="mdi-filter-remove-outline"
      variant="tonal"
      @click="emit('clear')"
    >
      Clear Filters
    </v-btn>
  </v-card>
</template>

<script lang="ts" setup>
  defineProps<{
    mode: 'loading-list' | 'loading-detail' | 'error' | 'empty'
    message?: string | null
  }>()

  const emit = defineEmits<{
    retry: []
    clear: []
  }>()
</script>
