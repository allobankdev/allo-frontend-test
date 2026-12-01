<template>
  <v-img
    :alt="alt"
    :aspect-ratio="aspectRatio"
    class="bg-surface-variant"
    cover
    :src="src"
  >
    <template #placeholder>
      <div class="d-flex align-center justify-center fill-height">
        <v-progress-circular
          color="primary"
          indeterminate
          size="24"
        />
      </div>
    </template>

    <template #error>
      <v-img
        :alt="alt"
        :aspect-ratio="aspectRatio"
        cover
        :src="FALLBACK.image"
      />
    </template>
  </v-img>
</template>

<script lang="ts" setup>
  import { FALLBACK } from '../utils/fallbacks'

  withDefaults(defineProps<{ src: string, alt: string, aspectRatio?: number | string }>(), {
    aspectRatio: 16 / 10,
  })
</script>
