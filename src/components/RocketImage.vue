<template>
  <div
    class="rocket-image-wrapper overflow-hidden"
    :style="wrapperStyle"
  >
    <v-img
      v-if="hasValidSrc"
      :alt="alt"
      :cover="cover"
      :height="height"
      :src="src ?? undefined"
      @error="onImageError"
    >
      <template #placeholder>
        <div class="d-flex align-center justify-center fill-height rocket-image-fallback">
          <v-progress-circular
            color="primary"
            indeterminate
            size="28"
            width="3"
          />
        </div>
      </template>
    </v-img>

    <div
      v-else
      :aria-label="`${alt} image unavailable`"
      class="d-flex flex-column align-center justify-center fill-height pa-4 text-center rocket-image-fallback"
      role="img"
    >
      <v-icon
        class="mb-2 text-medium-emphasis"
        icon="mdi-rocket-launch-outline"
        size="44"
      />
      <span class="text-caption text-medium-emphasis">
        Image unavailable
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'

  interface Props {
    src?: string | null
    alt: string
    height?: number | string
    cover?: boolean
  }

  const props = withDefaults(defineProps<Props>(), {
    src: null,
    height: 210,
    cover: true,
  })

  const hasLoadError = ref(false)

  watch(
    () => props.src,
    () => {
      hasLoadError.value = false
    },
  )

  const hasValidSrc = computed(() => {
    return Boolean(props.src && props.src.trim().length > 0 && !hasLoadError.value)
  })

  const wrapperStyle = computed(() => {
    const resolvedHeight = typeof props.height === 'number'
      ? `${props.height}px`
      : props.height

    return {
      height: resolvedHeight,
    }
  })

  function onImageError () {
    hasLoadError.value = true
  }
</script>

<style scoped>
.rocket-image-wrapper {
  width: 100%;
  background-color: rgba(var(--v-theme-surface-variant), 0.5);
}

.rocket-image-fallback {
  background: linear-gradient(
    135deg,
    rgba(var(--v-theme-primary), 0.12),
    rgba(var(--v-theme-secondary), 0.12)
  );
}
</style>
