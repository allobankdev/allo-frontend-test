<template>
  <v-card
    class="rocket-card d-flex flex-column h-100 rounded-lg overflow-hidden"
    color="surface"
    hover
    variant="outlined"
    @click="$emit('select', rocket.id)"
  >
    <div class="rocket-image-wrapper position-relative">
      <v-img
        v-if="rocket.imageUrl && !imageFailed"
        :alt="rocket.fullName"
        :src="rocket.imageUrl"
        cover
        height="210"
        @error="imageFailed = true"
      >
        <template #placeholder>
          <div class="d-flex align-center justify-center fill-height bg-surface-variant">
            <v-progress-circular
              color="primary"
              indeterminate
              size="28"
            />
          </div>
        </template>
      </v-img>

      <div
        v-else
        class="d-flex flex-column align-center justify-center bg-surface-variant text-medium-emphasis"
        style="height: 210px;"
      >
        <v-icon
          class="mb-2"
          icon="mdi-rocket-outline"
          size="48"
        />
        <span class="text-caption">No image available</span>
      </div>

      <v-chip
        v-if="rocket.isCustom"
        class="position-absolute"
        color="success"
        size="x-small"
        style="top: 12px; right: 12px;"
        variant="flat"
      >
        Added Locally
      </v-chip>
    </div>

    <v-card-item class="pb-1">
      <v-card-title class="text-h6 font-weight-bold text-wrap">
        {{ rocket.fullName }}
      </v-card-title>
      <v-card-subtitle v-if="rocket.country || rocket.maidenFlight">
        <span>{{ formatCountry(rocket.country) }}</span>
        <span v-if="rocket.maidenFlight"> &bull; First flight: {{ rocket.maidenFlight }}</span>
      </v-card-subtitle>
    </v-card-item>

    <v-card-text class="flex-grow-1 pt-2">
      <p class="text-body-2 text-medium-emphasis rocket-description">
        {{ formatDescription(rocket.description) }}
      </p>
    </v-card-text>

    <v-divider />

    <v-card-actions class="px-4 py-3 justify-space-between">
      <span class="text-caption text-medium-emphasis">
        Cost: <strong class="text-high-emphasis">{{ formatLaunchCost(rocket.launchCost) }}</strong>
      </span>
      <span class="text-caption text-primary font-weight-medium d-inline-flex align-center">
        View Details
        <v-icon
          class="ml-1"
          icon="mdi-arrow-right"
          size="16"
        />
      </span>
    </v-card-actions>
  </v-card>
</template>

<script lang="ts" setup>
  import { ref, watch } from 'vue'
  import type { Rocket } from '@/types/rocket'
  import { formatCountry, formatDescription, formatLaunchCost } from '@/utils/formatters'

  const props = defineProps<{
    rocket: Rocket
  }>()

  defineEmits<{
    select: [id: number]
  }>()

  const imageFailed = ref(false)

  watch(() => props.rocket.imageUrl, () => {
    imageFailed.value = false
  })
</script>

<style scoped>
.rocket-card {
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease;
}

.rocket-card:hover {
  transform: translateY(-3px);
  border-color: rgb(var(--v-theme-primary));
}

.rocket-description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}
</style>
