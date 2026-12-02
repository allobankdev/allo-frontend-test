<script setup lang="ts">
withDefaults(
  defineProps<{
    loading: boolean
    error: string | null
    variant?: 'list' | 'detail'
  }>(),
  {
    variant: 'list',
  }
)

defineEmits<{
  (e: 'retry'): void
}>()
</script>

<template>
  <v-row v-if="loading && variant === 'list'">
    <v-col
      v-for="n in 6"
      :key="n"
      cols="12"
      sm="6"
      md="4"
    >
      <v-card elevation="2">
        <v-skeleton-loader type="image, article" />
      </v-card>
    </v-col>
  </v-row>

  <v-card v-else-if="loading && variant === 'detail'" elevation="2">
    <v-skeleton-loader type="image" height="320" />
    <v-card-text class="pa-6">
      <v-skeleton-loader type="heading, paragraph" class="mb-4" />
      <v-divider class="my-4" />
      <v-row>
        <v-col v-for="n in 3" :key="n" cols="12" sm="4">
          <v-skeleton-loader type="list-item-two-line" />
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>

  <v-container v-else-if="error" class="d-flex justify-center py-12">
    <v-alert
      type="error"
      variant="tonal"
      max-width="500"
      title="Something went wrong"
      :text="error"
    >
      <template #append>
        <v-btn color="error" variant="flat" size="small" prepend-icon="mdi-refresh" @click="$emit('retry')">Retry</v-btn>
      </template>
    </v-alert>
  </v-container>
</template>