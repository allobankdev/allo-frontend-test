<template>
  <div class="rocket-image-wrapper">
    <v-img
      v-if="resolvedUrl && !hasImageError"
      :alt="alt"
      class="rocket-image"
      :cover="cover"
      :height="height"
      :src="resolvedUrl"
      @error="handleError"
    >
      <template #placeholder>
        <div class="d-flex align-center justify-center fill-height bg-surface-variant">
          <v-progress-circular
            color="primary"
            indeterminate
            size="28"
          />
        </div>
      </template>
    </v-img>

    <v-sheet
      v-else
      class="d-flex flex-column align-center justify-center text-medium-emphasis rocket-image-fallback"
      color="surface-variant"
      data-testid="rocket-image-fallback"
      :height="height"
    >
      <v-icon
        class="mb-2 opacity-70"
        icon="mdi-rocket-launch-outline"
        size="48"
      />
      <span class="text-caption font-weight-medium">Image unavailable</span>
    </v-sheet>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getRocketImageUrl } from '@/utils/formatters'

const props = withDefaults(defineProps<{
  src?: string | null
  alt: string
  height?: number | string
  cover?: boolean
}>(), {
  src: null,
  height: 200,
  cover: true,
})

const hasImageError = ref(false)
const resolvedUrl = computed(() => getRocketImageUrl(props.src))

watch(
  () => props.src,
  () => {
    hasImageError.value = false
  },
)

function handleError () {
  hasImageError.value = true
}
</script>

<style scoped>
.rocket-image-wrapper {
  width: 100%;
  overflow: hidden;
}

.rocket-image-fallback {
  width: 100%;
  background: linear-gradient(135deg, rgba(var(--v-theme-surface-variant), 0.7), rgba(var(--v-theme-surface), 0.95));
}
</style>
