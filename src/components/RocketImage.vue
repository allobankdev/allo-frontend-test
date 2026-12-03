<template>
  <div
    class="rocket-image-wrapper overflow-hidden"
    :style="{ height: typeof height === 'number' ? `${height}px` : height }"
  >
    <v-img
      v-if="src && !hasError"
      :alt="alt"
      cover
      :height="height"
      :src="src"
      @error="hasError = true"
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
      <template #error>
        <div class="d-flex flex-column align-center justify-center fill-height fallback-placeholder pa-4 text-center">
          <v-icon
            class="mb-2"
            color="primary"
            icon="mdi-rocket-launch-outline"
            size="48"
          />
          <span class="text-caption text-medium-emphasis">No image available</span>
        </div>
      </template>
    </v-img>

    <div
      v-else
      class="d-flex flex-column align-center justify-center fill-height fallback-placeholder pa-4 text-center"
    >
      <v-icon
        class="mb-2"
        color="primary"
        icon="mdi-rocket-launch-outline"
        size="48"
      />
      <span class="text-caption text-medium-emphasis">No image available</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref, watch } from 'vue'

  const props = withDefaults(defineProps<{
    src: string | null
    alt: string
    height?: number | string
  }>(), {
    height: 220,
  })

  const hasError = ref(false)

  watch(() => props.src, () => {
    hasError.value = false
  })
</script>

<style scoped>
.rocket-image-wrapper {
  width: 100%;
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.08), rgba(129, 140, 248, 0.14));
}

.fallback-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.12), rgba(129, 140, 248, 0.18));
}
</style>
