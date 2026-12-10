<script setup lang="ts">
import { useImageFallback } from '@/composables/useImageFallback'
import type { Rocket } from '@/types/rocket'

const props = defineProps<{ rocket: Rocket }>()

const { displayImage, markImageFailed } = useImageFallback(() => props.rocket.imageUrl)
</script>

<template>
  <v-card
    :to="`/rockets/${rocket.id}`"
    :aria-label="`View details for ${rocket.fullName}`"
    class="rocket-card h-100 d-flex flex-column"
    flat
  >
    <div class="rocket-card__media">
      <v-img
        :src="displayImage"
        :alt="`${rocket.fullName} launcher`"
        class="rocket-card__image"
        cover
        @error="markImageFailed"
      />
      <v-chip
        v-if="rocket.isCustom"
        class="rocket-card__badge"
        color="primary"
        size="x-small"
        variant="flat"
      >
        Custom
      </v-chip>
    </div>

    <div class="rocket-card__body flex-grow-1 pt-3">
      <h3 class="rocket-card__name text-subtitle-1 font-weight-bold text-truncate mb-1">
        {{ rocket.fullName }}
      </h3>
      <p class="rocket-card__meta text-caption text-medium-emphasis mb-2">
        {{ rocket.manufacturerName }}
        <span aria-hidden="true">·</span>
        {{ rocket.family }}
      </p>
      <p class="rocket-card__description text-body-2 text-medium-emphasis mb-0">
        {{ rocket.description }}
      </p>
    </div>

    <div class="rocket-card__footer d-flex align-center justify-space-between pt-3">
      <span class="text-caption text-medium-emphasis">
        {{ rocket.reusableLabel }}
        <span aria-hidden="true">·</span>
        {{ rocket.statusLabel }}
      </span>
      <span class="rocket-card__link text-caption font-weight-medium">
        View details
        <v-icon
          icon="mdi-arrow-right"
          size="14"
        />
      </span>
    </div>
  </v-card>
</template>

<style scoped>
.rocket-card {
  background: transparent;
  color: inherit;
}

.rocket-card__media {
  position: relative;
  overflow: hidden;
  aspect-ratio: 16 / 9;
  border-radius: 2px;
  background: #f5f5f5;
}

.rocket-card__image {
  height: 100%;
  transition: transform 200ms ease;
}

.rocket-card:hover .rocket-card__image {
  transform: scale(1.02);
}

.rocket-card__badge {
  position: absolute;
  top: 8px;
  right: 8px;
}

.rocket-card__footer {
  border-top: 1px solid #e5e5e5;
}

.rocket-card__description {
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.rocket-card__link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #d5001c;
}
</style>
