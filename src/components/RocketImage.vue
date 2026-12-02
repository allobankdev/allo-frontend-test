<!--
  RocketImage.vue

  A rocket's picture, with the two states that are not the picture itself kept
  apart: a spinner while a real URL is in flight, and a placeholder graphic
  when there is no URL at all or the one given cannot be loaded.

  Those are different situations and used to share one icon, so a rocket with
  no image looked like a card that had stalled mid-load. Sizing is passed
  through from the caller, since the list and the detail screen frame the
  image differently.
-->

<template>
  <v-img
    :alt="alt"
    :class="{ 'rocket-image--empty': isEmpty }"
    :cover="!isEmpty"
    :src="isEmpty ? emptyImage : (src ?? undefined)"
    @error="hasFailed = true"
  >
    <!--
      The spinner is for a real URL only. The fallback graphic is served from
      this origin, so spinning over it would be a flicker announcing nothing.
    -->
    <template #placeholder>
      <div class="d-flex align-center justify-center fill-height bg-surface-variant">
        <v-progress-circular
          v-if="!isEmpty"
          color="on-surface-variant"
          indeterminate
          :size="28"
          :width="3"
        />
      </div>
    </template>
  </v-img>
</template>

<script lang="ts" setup>
  import { computed, ref, watch } from 'vue'
  import emptyImage from '@/assets/empty-image.png'

  const props = defineProps<{
    src?: string | null
    alt?: string
  }>()

  /**
   * A URL that 404s or is simply not an image. The form accepts any URL, so
   * this is reachable through normal use, not only through bad data.
   */
  const hasFailed = ref(false)

  const isEmpty = computed(() => !props.src || hasFailed.value)

  // Moving between rockets reuses this component, so a previous failure must
  // not condemn the next rocket's image.
  watch(() => props.src, () => {
    hasFailed.value = false
  })
</script>

<style scoped>
/* The frame is still filled when the picture is missing, so the layout holds. */
.rocket-image--empty {
  background-color: rgb(var(--v-theme-surface-variant));
}

/*
 * The fallback is a glyph rather than a photograph, so it is inset instead of
 * filling the frame. `:deep` is required: the element carrying the graphic is
 * rendered inside `v-img`.
 */
.rocket-image--empty :deep(.v-img__img) {
  padding: 14%;
  opacity: 0.55;
}
</style>
