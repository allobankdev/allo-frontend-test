<template>
  <div v-if="mode === 'loading'">
    <v-row v-if="variant === 'grid'">
      <v-col
        v-for="n in 6"
        :key="n"
        cols="12"
        md="4"
        sm="6"
      >
        <v-card
          class="rounded-lg"
          color="surface"
          variant="outlined"
        >
          <v-skeleton-loader type="image, article" />
        </v-card>
      </v-col>
    </v-row>

    <v-card
      v-else
      class="rounded-lg pa-6"
      color="surface"
      variant="outlined"
    >
      <v-row>
        <v-col
          cols="12"
          md="5"
        >
          <v-skeleton-loader
            height="320"
            type="image"
          />
        </v-col>
        <v-col
          cols="12"
          md="7"
        >
          <v-skeleton-loader type="heading, paragraph, paragraph, list-item-two-line, list-item-two-line" />
        </v-col>
      </v-row>
    </v-card>
  </div>

  <v-card
    v-else-if="mode === 'error'"
    class="rounded-lg pa-8 text-center"
    color="surface"
    variant="outlined"
  >
    <v-avatar
      class="mb-4"
      color="error"
      size="56"
      variant="tonal"
    >
      <v-icon
        icon="mdi-alert-circle-outline"
        size="32"
      />
    </v-avatar>
    <h3 class="text-h6 font-weight-bold mb-2">
      {{ title || 'Something went wrong' }}
    </h3>
    <p
      class="text-body-2 text-medium-emphasis mx-auto mb-6"
      style="max-width: 480px;"
    >
      {{ message || 'Unable to load data from Launch Library 2 API.' }}
    </p>
    <v-btn
      color="primary"
      prepend-icon="mdi-refresh"
      variant="flat"
      @click="$emit('retry')"
    >
      Retry
    </v-btn>
  </v-card>

  <v-card
    v-else-if="mode === 'empty'"
    class="rounded-lg pa-8 text-center"
    color="surface"
    variant="outlined"
  >
    <v-avatar
      class="mb-4"
      color="secondary"
      size="56"
      variant="tonal"
    >
      <v-icon
        icon="mdi-rocket-outline"
        size="32"
      />
    </v-avatar>
    <h3 class="text-h6 font-weight-bold mb-2">
      {{ title || 'No rockets found' }}
    </h3>
    <p
      class="text-body-2 text-medium-emphasis mx-auto mb-4"
      style="max-width: 460px;"
    >
      {{ message || 'Try adjusting your search or filter criteria.' }}
    </p>
    <slot name="action" />
  </v-card>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{
    mode: 'loading' | 'error' | 'empty'
    variant?: 'grid' | 'detail'
    title?: string
    message?: string | null
  }>(), {
    variant: 'grid',
    title: '',
    message: '',
  })

  defineEmits<{
    retry: []
  }>()
</script>
