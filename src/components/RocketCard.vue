<template>
  <v-card
    border
    class="rocket-card d-flex flex-column h-100"
    rounded="xl"
    :to="`/rockets/${rocket.id}`"
    variant="flat"
  >
    <RocketImage
      :alt="rocket.name"
      :height="210"
      :src="rocket.imageUrl"
    />

    <v-card-text class="d-flex flex-column flex-grow-1 pa-5">
      <div class="d-flex flex-wrap align-center ga-2 mb-3">
        <v-chip
          v-if="rocket.isCustom"
          color="secondary"
          label
          size="x-small"
          variant="tonal"
        >
          Custom
        </v-chip>

        <v-chip
          v-if="rocket.family"
          color="primary"
          label
          size="x-small"
          variant="tonal"
        >
          {{ rocket.family }}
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

      <h2 class="text-h6 font-weight-bold text-high-emphasis mb-2">
        {{ rocket.name }}
      </h2>

      <p
        class="rocket-description text-body-2 mb-4"
        :class="rocket.description ? 'text-medium-emphasis' : 'text-disabled font-italic'"
      >
        {{ displayDescription }}
      </p>

      <div class="mt-auto pt-2 d-flex align-center justify-space-between text-primary text-body-2 font-weight-medium">
        <span>View details</span>
        <v-icon
          icon="mdi-arrow-right"
          size="18"
        />
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { Rocket } from '@/types/rocket'
  import { formatDescription } from '@/utils/formatters'

  interface Props {
    rocket: Rocket
  }

  const props = defineProps<Props>()

  const displayDescription = computed(() => formatDescription(props.rocket.description))
</script>

<style scoped>
.rocket-card {
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.rocket-card:hover {
  transform: translateY(-3px);
  border-color: rgb(var(--v-theme-primary)) !important;
}

.rocket-description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.55;
}
</style>
