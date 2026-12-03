<template>
  <v-card
    :to="{ name: '/rockets/[id]', params: { id: rocket.id } }"
    class="rocket-card d-flex flex-column h-100"
    hover
  >
    <RocketImage
      :alt="rocket.name"
      :src="rocket.imageUrl"
    />

    <v-card-item>
      <v-card-title class="text-wrap">
        {{ rocket.name }}
      </v-card-title>
      <v-card-subtitle class="d-flex flex-wrap ga-2 mt-1">
        <span v-if="firstFlightYear">First flight {{ firstFlightYear }}</span>
        <span v-else>No flight yet</span>
        <v-chip
          v-if="rocket.isLocal"
          color="secondary"
          density="comfortable"
          size="x-small"
          label
        >
          Local
        </v-chip>
        <v-chip
          v-else-if="getRocketStatus(rocket) === 'active'"
          color="success"
          density="comfortable"
          size="x-small"
          label
        >
          Active
        </v-chip>
      </v-card-subtitle>
    </v-card-item>

    <v-card-text>
      <!-- Clamp on the inner <p>: on the padded card-text a 4th line would peek through. -->
      <p class="rocket-card__description">
        {{ rocket.description ?? 'No description available.' }}
      </p>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import RocketImage from '@/components/common/RocketImage.vue'
  import { yearOf } from '@/utils/format'
  import { getRocketStatus } from '@/utils/rocketStatus'
  import type { Rocket } from '@/types/rocket'

  const props = defineProps<{ rocket: Rocket }>()

  const firstFlightYear = computed(() => yearOf(props.rocket.firstFlight))
</script>

<style scoped>
.rocket-card__description {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
}
</style>
