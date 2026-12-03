<template>
  <!-- When there is no URL, or the image fails or takes too long to load, show
       a placeholder of the same size so cards in the grid stay even. -->
  <v-img
    v-if="src && !failed"
    :alt="alt"
    :aspect-ratio="aspectRatio"
    :cover="cover"
    :src="src"
    class="rocket-image bg-surface-light"
    @error="onError"
    @load="clearLoadTimer"
    @loadstart="startLoadTimer"
  >
    <template #placeholder>
      <div class="d-flex align-center justify-center fill-height">
        <v-progress-circular
          color="grey"
          indeterminate
          size="32"
        />
      </div>
    </template>
  </v-img>

  <v-responsive
    v-else
    :aspect-ratio="aspectRatio"
    class="rocket-image bg-surface-light"
    role="img"
    :aria-label="`${alt} (no image available)`"
  >
    <div class="d-flex flex-column align-center justify-center fill-height text-medium-emphasis">
      <v-icon
        icon="mdi-rocket-launch-outline"
        size="56"
      />
      <span class="text-caption mt-2">No image available</span>
    </div>
  </v-responsive>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, ref, watch } from 'vue'

  // A stalled image host can keep a request open for a long time; give up
  // and show the placeholder instead of an endless spinner.
  const LOAD_TIMEOUT_MS = 15_000

  const props = withDefaults(defineProps<{
    src: string | null
    alt: string
    aspectRatio?: number
    cover?: boolean
  }>(), {
    aspectRatio: 4 / 3,
    cover: true,
  })

  const failed = ref(false)
  let loadTimer: ReturnType<typeof setTimeout> | undefined

  function clearLoadTimer () {
    clearTimeout(loadTimer)
  }

  // v-img loads lazily, so the timer starts when loading actually begins.
  function startLoadTimer () {
    clearLoadTimer()
    loadTimer = setTimeout(() => {
      failed.value = true
    }, LOAD_TIMEOUT_MS)
  }

  function onError () {
    clearLoadTimer()
    failed.value = true
  }

  // The same component can be reused for another rocket (e.g. moving between
  // detail pages), so give the new URL a fresh chance to load.
  watch(() => props.src, () => {
    clearLoadTimer()
    failed.value = false
  })

  // Lifecycle: no timer may fire after the component is gone.
  onBeforeUnmount(clearLoadTimer)
</script>
