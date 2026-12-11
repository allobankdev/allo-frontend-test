<script setup lang="ts">
import { computed } from 'vue'
import type { Rocket } from '@/types/rocket'

const props = defineProps<{
  rocket: Rocket
}>()

const rocketName = computed(() =>
  props.rocket.full_name?.trim() ||
  props.rocket.name?.trim() ||
  'Unknown Rocket'
)
</script>

<template>
  <v-card
    class="rocket-card d-flex flex-column"
    rounded="lg"
    elevation="2"
    height="100%"
  >
    <v-img
      v-if="rocket.image_url"
      :src="rocket.image_url"
      :alt="rocketName"
      height="240"
      cover
    >
      <template #placeholder>
        <div class="image-placeholder">
          <v-progress-circular
            indeterminate
            color="primary"
          />
        </div>
      </template>

      <template #error>
        <div class="image-placeholder">
          <v-icon size="64">
            mdi-rocket-launch-outline
          </v-icon>

          <span>Image unavailable</span>
        </div>
      </template>
    </v-img>

    <div
      v-else
      class="image-placeholder"
    >
      <v-icon size="64">
        mdi-rocket-launch-outline
      </v-icon>

      <span>Image unavailable</span>
    </div>

    <v-card-title class="rocket-title">
      {{ rocketName }}
    </v-card-title>

    <v-card-subtitle>
      {{ rocket.manufacturer?.name || 'Unknown manufacturer' }}
    </v-card-subtitle>

    <v-card-text class="flex-grow-1">
      <p class="rocket-description">
        {{ rocket.description?.trim() || 'No description available.' }}
      </p>
    </v-card-text>

    <v-divider />

    <v-card-actions class="pa-4">
      <v-btn
        color="primary"
        variant="text"
        :to="`/rockets/${rocket.id}`"
        block
      >
        View Details

        <v-icon end>
          mdi-arrow-right
        </v-icon>
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<style scoped>
.rocket-card {
  overflow: hidden;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.rocket-card:hover {
  transform: translateY(-4px);
}

.rocket-title {
  white-space: normal;
  font-weight: 700;
}

.rocket-description {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.6;
}

.image-placeholder {
  height: 240px;
  background: #1e293b;
  color: #94a3b8;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
</style>