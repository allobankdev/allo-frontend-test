<template>
  <v-img
    v-if="src && !failed"
    :alt="alt"
    :aspect-ratio="aspectRatio"
    cover
    :src="src"
    @error="failed = true"
  >
    <template #placeholder>
      <div class="d-flex align-center justify-center fill-height">
        <v-progress-circular color="grey" indeterminate />
      </div>
    </template>
  </v-img>

  <v-responsive v-else :aspect-ratio="aspectRatio" class="bg-surface-light">
    <div
      class="d-flex flex-column align-center justify-center fill-height text-medium-emphasis"
      role="img"
      :aria-label="`${alt} (no image available)`"
    >
      <v-icon icon="mdi-rocket-launch-outline" size="48" />
      <span class="text-caption mt-2">No image available</span>
    </div>
  </v-responsive>
</template>

<script lang="ts" setup>
/**
 * RocketImage shows a rocket photo, or a placeholder when the URL is missing or fails to load.
 *
 * @example
 * <RocketImage :src="rocket.imageUrl" :alt="rocket.name" :aspect-ratio="16 / 9" />
 */
import { ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    src: string | null
    alt: string
    aspectRatio?: number
  }>(),
  { aspectRatio: 16 / 9 },
)

const failed = ref(false)

watch(
  () => props.src,
  () => {
    failed.value = false
  },
)
</script>
