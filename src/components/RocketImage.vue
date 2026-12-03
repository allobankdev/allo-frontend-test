<template>
  <div
    class="rocket-image-wrapper"
    :style="{ height: typeof height === 'number' ? `${height}px` : height }"
  >
    <v-img
      v-if="hasValidSrc"
      :alt="alt"
      :cover="cover"
      :height="height"
      :src="src ?? undefined"
      @error="handleImageError"
    >
      <template #placeholder>
        <div class="d-flex align-center justify-center fill-height bg-surface-variant">
          <v-progress-circular
            color="primary"
            indeterminate
            size="32"
          />
        </div>
      </template>
    </v-img>

    <div
      v-else
      class="d-flex flex-column align-center justify-center fill-height text-medium-emphasis rocket-image-fallback px-4 text-center"
    >
      <v-icon
        class="mb-2"
        color="primary"
        icon="mdi-rocket-launch-outline"
        size="48"
      />
      <span class="text-caption font-weight-medium">No image available</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed, ref, watch } from 'vue'

  const props = withDefaults(defineProps<{
    src?: string | null
    alt: string
    height?: number | string
    cover?: boolean
  }>(), {
    src: null,
    height: 220,
    cover: true,
  })

  const imageFailed = ref(false)

  watch(() => props.src, () => {
    imageFailed.value = false
  })

  const hasValidSrc = computed(() => {
    return Boolean(props.src && props.src.trim().length > 0 && !imageFailed.value)
  })

  function handleImageError (): void {
    imageFailed.value = true
  }
</script>

<style scoped>
.rocket-image-wrapper {
  width: 100%;
  overflow: hidden;
  background: rgba(var(--v-theme-surface-variant), 0.16);
}

.rocket-image-fallback {
  background: linear-gradient(
    135deg,
    rgba(var(--v-theme-primary), 0.12),
    rgba(var(--v-theme-surface-variant), 0.22)
  );
}
</style>
