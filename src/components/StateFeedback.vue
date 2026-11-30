<template>
  <div
    v-if="mode === 'loading'"
    data-testid="state-loading"
  >
    <v-row v-if="variant === 'grid'">
      <v-col
        v-for="item in 6"
        :key="item"
        cols="12"
        md="4"
        sm="6"
      >
        <v-skeleton-loader
          class="border rounded-lg"
          type="image, article"
        />
      </v-col>
    </v-row>

    <v-card
      v-else
      class="pa-6"
      rounded="lg"
      variant="outlined"
    >
      <v-skeleton-loader type="image, heading, paragraph, list-item-two-line" />
    </v-card>
  </div>

  <v-card
    v-else-if="mode === 'error'"
    class="pa-8 text-center mx-auto"
    data-testid="state-error"
    max-width="560"
    rounded="lg"
    variant="outlined"
  >
    <v-icon
      class="mb-3"
      color="error"
      icon="mdi-alert-circle-outline"
      size="52"
    />
    <h2 class="text-h6 font-weight-bold mb-2">
      {{ title || 'Failed to load rocket data' }}
    </h2>
    <p class="text-body-2 text-medium-emphasis mb-6">
      {{ message || 'Something went wrong while fetching data from the API.' }}
    </p>

    <div class="d-flex flex-wrap justify-center ga-3">
      <v-btn
        v-if="showRetry"
        color="primary"
        data-testid="retry-button"
        prepend-icon="mdi-refresh"
        variant="flat"
        @click="emit('retry')"
      >
        {{ retryLabel }}
      </v-btn>
      <v-btn
        v-if="actionLabel"
        data-testid="error-action-button"
        variant="tonal"
        @click="emit('action')"
      >
        {{ actionLabel }}
      </v-btn>
    </div>
  </v-card>

  <v-card
    v-else
    class="pa-8 text-center mx-auto"
    data-testid="state-empty"
    max-width="560"
    rounded="lg"
    variant="outlined"
  >
    <v-icon
      class="mb-3 text-medium-emphasis"
      icon="mdi-rocket-outline"
      size="52"
    />
    <h2 class="text-h6 font-weight-bold mb-2">
      {{ title || 'No rockets found' }}
    </h2>
    <p class="text-body-2 text-medium-emphasis mb-6">
      {{ message || 'Try adjusting your filters or adding a new rocket.' }}
    </p>
    <v-btn
      v-if="actionLabel"
      color="primary"
      data-testid="empty-action-button"
      variant="tonal"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </v-btn>
  </v-card>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  mode: 'loading' | 'error' | 'empty'
  variant?: 'grid' | 'detail'
  title?: string
  message?: string | null
  retryLabel?: string
  showRetry?: boolean
  actionLabel?: string
}>(), {
  variant: 'grid',
  title: undefined,
  message: undefined,
  retryLabel: 'Retry',
  showRetry: true,
  actionLabel: undefined,
})

const emit = defineEmits<{
  retry: []
  action: []
}>()
</script>
