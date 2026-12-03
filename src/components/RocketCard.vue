<template>
  <v-card
    class="rocket-card d-flex flex-column fill-height"
    hover
    rounded="lg"
    :to="`/rockets/${rocket.id}`"
  >
    <RocketImage
      :alt="rocket.fullName"
      :height="220"
      :src="rocket.imageUrl"
    />

    <v-card-item>
      <div class="d-flex align-center justify-space-between ga-2 mb-1">
        <v-card-title class="pa-0 text-subtitle-1 font-weight-bold text-truncate">
          {{ rocket.fullName }}
        </v-card-title>
        <div class="d-flex align-center ga-1 flex-shrink-0">
          <v-chip
            v-if="rocket.isLocal"
            color="secondary"
            label
            size="x-small"
            variant="tonal"
          >
            Custom
          </v-chip>
          <v-chip
            v-if="rocket.active !== null"
            :color="rocket.active ? 'success' : 'default'"
            label
            size="x-small"
            variant="tonal"
          >
            {{ rocket.active ? 'Active' : 'Retired' }}
          </v-chip>
        </div>
      </div>
    </v-card-item>

    <v-card-text class="flex-grow-1 pt-0">
      <p
        class="text-body-2"
        :class="hasDescription ? 'text-high-emphasis' : 'text-medium-emphasis font-italic'"
      >
        {{ truncatedDescription }}
      </p>
    </v-card-text>

    <v-card-actions class="px-4 pb-4 pt-0">
      <v-spacer />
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
  import { computed } from 'vue'
  import type { Rocket } from '@/types/rocket'
  import { truncateText } from '@/utils/formatters'

  const props = defineProps<{
    rocket: Rocket
  }>()

  const hasDescription = computed(() => Boolean(props.rocket.description?.trim()))
  const truncatedDescription = computed(() => truncateText(props.rocket.description, 145))
</script>

<style scoped>
.rocket-card {
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.rocket-card:hover {
  transform: translateY(-2px);
}
</style>
