<template>
  <v-img
    v-if="showImage"
    :src="src ?? undefined"
    :alt="alt"
    :height="height"
    :aspect-ratio="aspectRatio"
    cover
    class="bg-grey-darken-3"
    @error="hasError = true"
  >
    <template #placeholder>
      <div class="d-flex align-center justify-center fill-height">
        <v-progress-circular
          color="grey-lighten-1"
          indeterminate
        />
      </div>
    </template>
  </v-img>

  <div
    v-else
    class="rocket-image__fallback d-flex flex-column align-center justify-center bg-grey-darken-3 text-grey"
    :style="{ height: height ? `${height}px` : undefined, aspectRatio: height ? undefined : aspectRatio }"
    role="img"
    :aria-label="`${alt} (no image available)`"
  >
    <v-icon
      icon="mdi-rocket-launch-outline"
      size="48"
    />
    <span class="text-caption mt-2">No image available</span>
  </div>
</template>

<script lang="ts" setup>
  import { computed, ref, watch } from 'vue'

  const props = withDefaults(defineProps<{
    src: string | null
    alt: string
    height?: number | string
    aspectRatio?: number
  }>(), {
    height: undefined,
    aspectRatio: 16 / 9,
  })

  const hasError = ref(false)

  // Reset the error state when the image source changes.
  watch(() => props.src, () => {
    hasError.value = false
  })

  const showImage = computed(() => Boolean(props.src) && !hasError.value)
</script>

<style scoped>
.rocket-image__fallback {
  width: 100%;
}
</style>
