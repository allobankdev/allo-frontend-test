<template>
  <v-card
    :to="{ name: '/rockets/[id]', params: { id: rocket.id } }"
    class="rocket-card d-flex flex-column h-100"
    hover
  >
    <RocketImage
      :src="rocket.imageUrl"
      :alt="rocket.name"
      :height="200"
    />

    <v-card-item>
      <v-card-title class="text-wrap">
        {{ rocket.name }}
      </v-card-title>
      <v-card-subtitle class="d-flex flex-wrap ga-1 mt-1">
        <v-chip
          v-if="rocket.isLocal"
          color="primary"
          size="x-small"
          label
        >
          Added by you
        </v-chip>
        <v-chip
          v-if="rocket.family"
          size="x-small"
          label
        >
          {{ rocket.family }}
        </v-chip>
        <RocketStatusChip :active="rocket.active" />
      </v-card-subtitle>
    </v-card-item>

    <v-card-text class="rocket-card__description">
      {{ rocket.description ?? 'No description available.' }}
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import RocketImage from '@/components/RocketImage.vue'
  import RocketStatusChip from '@/components/RocketStatusChip.vue'
  import type { Rocket } from '@/types/rocket'

  defineProps<{
    rocket: Rocket
  }>()
</script>

<style scoped>
.rocket-card__description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
