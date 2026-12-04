<template>
  <!-- When there is no URL, or the image fails or takes too long to load, show
       a placeholder of the same size so cards in the grid stay even. -->
  <v-img
    v-if="imageUrl && !failed"
    :alt="alt"
    :aspect-ratio="aspectRatio"
    :cover="cover"
    :src="imageUrl"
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
  import { computed, onBeforeUnmount, ref, watch } from 'vue'
  import { resolveImageUrl } from '@/utils/image'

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

  const emit = defineEmits<{
    /** The image could not be shown (error or timeout); the placeholder is on screen. */
    failed: []
  }>()

  // Goes through the optional image proxy (see IMAGE_PROXY_URL in config.ts).
  const imageUrl = computed(() => resolveImageUrl(props.src))

  const failed = ref(false)
  let loadTimer: ReturnType<typeof setTimeout> | undefined

  function clearLoadTimer () {
    clearTimeout(loadTimer)
  }

  // v-img loads lazily, so the timer starts when loading actually begins.
  function startLoadTimer () {
    clearLoadTimer()
    loadTimer = setTimeout(markFailed, LOAD_TIMEOUT_MS)
  }

  function markFailed () {
    failed.value = true
    emit('failed')
  }

  function onError () {
    clearLoadTimer()
    markFailed()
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

<style scoped>
/* v-img / v-responsive grow by default (flex: 1 0 auto). Inside a card that is
   stretched to its row's height this made short cards' images taller. */
.rocket-image {
  flex: 0 0 auto;
}
</style>
