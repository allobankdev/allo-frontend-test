<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Rocket } from '@/types/rocket'

const props = defineProps<{
  rocket: Rocket
}>()

const imageError = ref(false)

watch(
  () => props.rocket.image_url,
  () => {
    imageError.value = false
  }
)
</script>

<template>
  <v-card
    :to="`/rockets/${rocket.id}`"
    hover
    rounded="lg"
    border
    class="rocket-card d-flex flex-column h-100 bg-white"
  >
    <div class="position-relative overflow-hidden">
      <v-img
        v-if="rocket.image_url && !imageError"
        :src="rocket.image_url"
        height="200"
        cover
        class="rocket-card__img"
        @error="imageError = true"
      >
        <template #placeholder>
          <div class="d-flex align-center justify-center fill-height bg-grey-lighten-3">
            <v-progress-circular
              indeterminate
              color="primary"
              size="28"
            />
          </div>
        </template>
      </v-img>

      <v-sheet
        v-else
        height="200"
        color="grey-lighten-3"
        class="d-flex flex-column align-center justify-center text-medium-emphasis"
      >
        <v-icon
          icon="mdi-rocket-launch"
          size="52"
          class="mb-2"
        />
        <span class="text-caption">No image available</span>
      </v-sheet>

      <v-chip
        v-if="rocket.isLocal"
        color="primary"
        size="small"
        variant="elevated"
        class="position-absolute top-0 right-0 ma-2"
      >
        Custom
      </v-chip>
    </div>

    <v-card-title class="d-flex align-start justify-space-between ga-2 pt-4 pb-1">
      <span class="text-subtitle-1 font-weight-bold text-wrap">
        {{ rocket.full_name }}
      </span>
      <span
        class="country-badge flex-shrink-0"
        :class="rocket.manufacturer?.country_code ? 'country-badge--known' : 'country-badge--unknown'"
      >
        {{ rocket.manufacturer?.country_code || 'Unknown' }}
      </span>
    </v-card-title>

    <v-card-text class="flex-grow-1 pt-1">
      <p class="text-body-2 text-medium-emphasis line-clamp-3">
        {{ rocket.description || 'No description available' }}
      </p>
    </v-card-text>

    <v-divider />

    <v-card-actions class="px-4 py-2 justify-end bg-white">
      <span class="text-caption font-weight-medium text-primary">
        View Details →
      </span>
    </v-card-actions>
  </v-card>
</template>

<style scoped>
.rocket-card {
  transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
}

.rocket-card:hover {
  transform: translateY(-4px);
  border-color: #dbeafe !important;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.1) !important;
}

.rocket-card__img {
  transition: transform 0.35s ease;
}

.rocket-card:hover .rocket-card__img {
  transform: scale(1.04);
}

.country-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1.2;
}

.country-badge--known {
  background-color: #d2f4b2;
  color: #2f5e16;
}

.country-badge--unknown {
  background-color: #fde2e1;
  color: #9b2c2c;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>