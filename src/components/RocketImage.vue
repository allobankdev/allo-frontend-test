<template>
  <div
    class="rocket-image-wrapper bg-surface-variant overflow-hidden"
    :style="wrapperStyle"
  >
    <v-img
      v-if="src && !hasError"
      :alt="alt"
      :aspect-ratio="normalizedAspectRatio"
      :cover="cover"
      :height="height"
      :src="src"
      @error="hasError = true"
    >
      <template #placeholder>
        <div class="d-flex align-center justify-center fill-height">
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
      class="d-flex flex-column align-center justify-center text-medium-emphasis fill-height pa-4 text-center"
      :style="fallbackStyle"
    >
      <v-icon
        class="mb-2"
        icon="mdi-rocket-launch-outline"
        size="48"
      />
      <span class="text-caption font-weight-medium">
        No image available
      </span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    src: string | null
    alt: string
    aspectRatio?: number | string
    height?: number | string
    cover?: boolean
  }>(),
  {
    aspectRatio: undefined,
    height: undefined,
    cover: true,
  }
)

const hasError = ref(false)

watch(
  () => props.src,
  () => {
    hasError.value = false
  }
)

const normalizedAspectRatio = computed<number | undefined>(() => {
  if (props.aspectRatio === undefined) {
    return undefined
  }
  if (typeof props.aspectRatio === 'number') {
    return Number.isFinite(props.aspectRatio) && props.aspectRatio > 0
      ? props.aspectRatio
      : undefined
  }
  const trimmed = props.aspectRatio.trim()
  if (trimmed.includes('/')) {
    const [w, h] = trimmed.split('/').map(Number)
    return w > 0 && h > 0 ? w / h : undefined
  }
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined
})

const wrapperStyle = computed(() => ({
  width: '100%',
}))

const fallbackStyle = computed(() => {
  if (props.height !== undefined) {
    const heightValue =
      typeof props.height === 'number' ? `${props.height}px` : props.height
    return { height: heightValue, minHeight: '240px' }
  }
  if (normalizedAspectRatio.value !== undefined) {
    return { aspectRatio: String(normalizedAspectRatio.value) }
  }
  return { minHeight: '240px' }
})
</script>
