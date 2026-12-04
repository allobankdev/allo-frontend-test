<template>
  <!-- Product-photo style gallery: swipe (touch), arrows or ←/→ keys to move,
       thumbnails below to jump to a photo. -->
  <section
    :aria-label="`${alt} photos`"
    aria-roledescription="carousel"
    class="rocket-gallery"
    tabindex="0"
    @keydown.left.prevent="go(-1)"
    @keydown.right.prevent="go(1)"
  >
    <v-card
      class="overflow-hidden position-relative"
      variant="flat"
    >
      <!-- With one photo (or none) there is nothing to swipe. -->
      <RocketImage
        v-if="shown.length <= 1"
        :alt="alt"
        :aspect-ratio="aspectRatio"
        :src="shown[0]?.src ?? null"
      />

      <template v-else>
        <v-window
          v-model="current"
          class="rocket-gallery__window"
          continuous
          show-arrows
        >
          <template #prev="{ props: arrow }">
            <v-btn
              aria-label="Previous photo"
              class="rocket-gallery__arrow"
              icon="mdi-chevron-left"
              size="small"
              variant="elevated"
              @click="arrow.onClick"
            />
          </template>
          <template #next="{ props: arrow }">
            <v-btn
              aria-label="Next photo"
              class="rocket-gallery__arrow"
              icon="mdi-chevron-right"
              size="small"
              variant="elevated"
              @click="arrow.onClick"
            />
          </template>

          <v-window-item
            v-for="(photo, index) in shown"
            :key="photo.src"
            :aria-label="`Photo ${index + 1} of ${shown.length}`"
            aria-roledescription="slide"
          >
            <RocketImage
              :alt="photo.caption ?? alt"
              :aspect-ratio="aspectRatio"
              :src="photo.src"
              @failed="dropPhoto(photo.src)"
            />
          </v-window-item>
        </v-window>

        <v-chip
          aria-live="polite"
          class="rocket-gallery__counter"
          size="small"
          variant="flat"
        >
          {{ current + 1 }} / {{ shown.length }}
        </v-chip>
      </template>
    </v-card>

    <!-- Caption and credit of the photo on screen. -->
    <p
      v-if="active?.caption || active?.credit"
      class="text-caption text-medium-emphasis mt-2 mb-0"
    >
      {{ active.caption }}
      <a
        v-if="active.credit"
        :href="active.credit.url"
        class="rocket-gallery__credit"
        rel="noopener"
        target="_blank"
      >Photo: {{ active.credit.label }}</a>
    </p>

    <!-- Thumbnails -->
    <div
      v-if="shown.length > 1"
      class="rocket-gallery__thumbs d-flex ga-2 mt-3 pb-1"
    >
      <button
        v-for="(photo, index) in shown"
        :key="photo.src"
        :aria-current="index === current"
        :aria-label="`Show photo ${index + 1}`"
        :class="['rocket-gallery__thumb', { 'rocket-gallery__thumb--active': index === current }]"
        type="button"
        @click="current = index"
      >
        <v-img
          :src="thumbUrl(photo.src)"
          class="bg-surface-light"
          height="56"
          width="56"
          cover
          @error="dropPhoto(photo.src)"
        />
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import RocketImage from '@/components/common/RocketImage.vue'
  import { resolveImageUrl } from '@/utils/image'
  import type { RocketPhoto } from '@/types/photo'

  const props = withDefaults(defineProps<{
    photos: RocketPhoto[]
    alt: string
    aspectRatio?: number
  }>(), {
    aspectRatio: 3 / 4,
  })

  // Photos that failed to load are left out, so no slide is an empty
  // placeholder. If every photo fails, the first stays to show the placeholder.
  const failed = ref<Set<string>>(new Set())
  const shown = computed(() => {
    const loaded = props.photos.filter(photo => !failed.value.has(photo.src))
    return loaded.length ? loaded : props.photos.slice(0, 1)
  })

  const current = ref(0)
  const active = computed(() => shown.value[current.value] ?? null)

  function dropPhoto (src: string) {
    failed.value = new Set(failed.value).add(src)
  }

  function go (step: number) {
    const count = shown.value.length
    if (count > 1) current.value = (current.value + step + count) % count
  }

  function thumbUrl (src: string) {
    return resolveImageUrl(src) ?? undefined
  }

  // Another rocket (or a shorter list): start again at its first photo.
  watch(() => props.photos[0]?.src, () => {
    current.value = 0
    failed.value = new Set()
  })
  watch(() => shown.value.length, count => {
    if (current.value >= count) current.value = 0
  })
</script>

<style scoped>
.rocket-gallery:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 4px;
  border-radius: 4px;
}

.rocket-gallery__arrow {
  opacity: 0.85;
}

.rocket-gallery__counter {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 1;
  background: rgba(0, 0, 0, 0.6) !important;
  color: #fff !important;
}

.rocket-gallery__credit {
  color: rgb(var(--v-theme-primary));
  white-space: nowrap;
}

.rocket-gallery__thumbs {
  overflow-x: auto;
  scrollbar-width: thin;
}

.rocket-gallery__thumb {
  flex: 0 0 auto;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 6px;
  overflow: hidden;
  opacity: 0.6;
  cursor: pointer;
  transition: opacity 0.15s, border-color 0.15s;
}

.rocket-gallery__thumb:hover,
.rocket-gallery__thumb:focus-visible {
  opacity: 1;
}

.rocket-gallery__thumb--active {
  border-color: rgb(var(--v-theme-primary));
  opacity: 1;
}
</style>
