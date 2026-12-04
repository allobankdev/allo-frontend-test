<template>
  <v-card
    class="h-100 d-flex flex-column"
    :to="{ path: `/rockets/${rocket.id}` }"
  >
    <RocketImage
      :alt="rocket.name"
      height="200"
      :src="rocket.imageUrl"
    />
    <v-card-title class="text-wrap">
      {{ rocket.name }}
      <v-chip
        v-if="rocket.isLocal"
        class="ml-2"
        color="primary"
        size="x-small"
      >
        New
      </v-chip>
      <v-chip
        v-if="rocket.active !== null"
        class="ml-2"
        :color="rocket.active ? 'success' : 'grey'"
        size="x-small"
      >
        {{ rocket.active ? 'Active' : 'Retired' }}
      </v-chip>
    </v-card-title>
    <v-card-text class="flex-grow-1">
      <div class="description">
        {{ rocket.description || 'No description available.' }}
      </div>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import type { Rocket } from '@/types/rocket'

  defineProps<{ rocket: Rocket }>()
</script>

<style scoped>
.description {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  line-clamp: 4;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
