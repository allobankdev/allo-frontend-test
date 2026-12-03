<template>
  <v-card
    class="rocket-card d-flex flex-column fill-height"
    hover
    rounded="lg"
    :to="`/rockets/${rocket.id}`"
    variant="elevated"
  >
    <RocketImage
      :alt="rocketName"
      :height="220"
      :src="rocket.imageUrl"
    />

    <v-card-item class="pb-1">
      <div class="d-flex align-center justify-space-between ga-2 mb-1">
        <v-card-title class="pa-0 text-h6 font-weight-bold text-truncate">
          {{ rocketName }}
        </v-card-title>
        <v-chip
          v-if="rocket.isLocal"
          color="secondary"
          label
          size="x-small"
          variant="tonal"
        >
          Custom
        </v-chip>
      </div>

      <div class="d-flex flex-wrap ga-2 mt-1">
        <v-chip
          v-if="rocket.active !== null"
          :color="rocket.active ? 'success' : 'default'"
          size="x-small"
          variant="tonal"
        >
          {{ rocket.active ? 'Active' : 'Retired' }}
        </v-chip>
        <v-chip
          v-if="rocket.reusable !== null"
          :color="rocket.reusable ? 'info' : 'default'"
          size="x-small"
          variant="tonal"
        >
          {{ rocket.reusable ? 'Reusable' : 'Expendable' }}
        </v-chip>
      </div>
    </v-card-item>

    <v-card-text class="flex-grow-1 pt-2">
      <p class="text-body-2 text-medium-emphasis rocket-card-description">
        {{ rocketDescription }}
      </p>
    </v-card-text>

    <v-divider />

    <v-card-actions class="px-4 py-3">
      <span class="text-caption text-medium-emphasis">
        View specifications
      </span>
      <v-spacer />
      <v-icon
        color="primary"
        icon="mdi-arrow-right"
        size="18"
      />
    </v-card-actions>
  </v-card>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import RocketImage from '@/components/RocketImage.vue'
  import type { Rocket } from '@/types/rocket'
  import { formatDescription, formatRocketName } from '@/utils/formatters'

  const props = defineProps<{
    rocket: Rocket
  }>()

  const rocketName = computed(() => formatRocketName(props.rocket))
  const rocketDescription = computed(() => formatDescription(props.rocket.description))
</script>

<style scoped>
.rocket-card {
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.rocket-card:hover {
  transform: translateY(-2px);
}

.rocket-card-description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}
</style>
