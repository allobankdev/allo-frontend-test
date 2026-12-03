<!-- RocketCard: one rocket in the list. The whole card links to the detail page. -->
<template>
  <v-card
    :to="{ name: '/rockets/[id]', params: { id: rocket.id } }"
    class="h-100 d-flex flex-column"
    :aria-label="`View details for ${rocket.name}`"
    data-testid="rocket-card"
  >
    <RocketImage
      :src="rocket.imageUrl"
      :alt="rocket.name"
    />

    <v-card-item>
      <v-card-title class="text-wrap">
        {{ rocket.name }}
      </v-card-title>
      <template
        v-if="rocket.source === 'local'"
        #append
      >
        <v-chip
          size="small"
          color="secondary"
          label
        >
          Added by you
        </v-chip>
      </template>
    </v-card-item>

    <v-card-text class="flex-grow-1">
      <p
        v-if="rocket.description"
        class="description"
      >
        {{ rocket.description }}
      </p>
      <p
        v-else
        class="text-medium-emphasis font-italic"
      >
        No description available.
      </p>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import type { Rocket } from '@/models/rocket'

  defineProps<{ rocket: Rocket }>()
</script>

<style scoped>
.description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
