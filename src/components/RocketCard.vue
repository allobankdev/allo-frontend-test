<script setup lang="ts">
import { ref, watch } from "vue";
import type { Rocket } from "@/types/rocket";
import { DEFAULT_ROCKET_IMAGE, getSafeDescription } from "@/utils/formatters";

const props = defineProps<{
  rocket: Rocket;
}>();

const imgSrc = ref(props.rocket.image_url || DEFAULT_ROCKET_IMAGE);

watch(
  () => props.rocket.image_url,
  (newUrl) => {
    imgSrc.value = newUrl || DEFAULT_ROCKET_IMAGE;
  },
);

function handleImageError() {
  imgSrc.value = DEFAULT_ROCKET_IMAGE;
}
</script>

<template>
  <v-card
    :to="`/rockets/${rocket.id}`"
    class="d-flex flex-column h-100"
    hover
    rounded="xl"
  >
    <v-img
      :src="imgSrc"
      height="210"
      cover
      class="bg-grey-darken-3"
      @error="handleImageError"
    >
      <template #placeholder>
        <div class="d-flex align-center justify-center fill-height">
          <v-progress-circular indeterminate color="grey-lighten-2" />
        </div>
      </template>

      <div class="d-flex justify-end pa-2 ga-1">
        <v-chip
          v-if="rocket.isLocal"
          color="info"
          size="small"
          variant="elevated"
        >
          Custom
        </v-chip>
        <v-chip
          :color="rocket.active ? 'success' : 'grey-darken-1'"
          size="small"
          variant="elevated"
        >
          {{ rocket.active ? "Active" : "Retired" }}
        </v-chip>
      </div>
    </v-img>

    <v-card-title class="text-h6 font-weight-bold pt-4">
      {{ rocket.full_name || rocket.name || "Unnamed Rocket" }}
    </v-card-title>

    <v-card-text class="text-body-2 text-medium-emphasis flex-grow-1">
      <p class="rocket-description">
        {{ getSafeDescription(rocket.description) }}
      </p>
    </v-card-text>

    <v-divider />

    <v-card-actions class="px-4 py-3">
      <span class="text-caption text-teal-accent-3 font-weight-medium">
        View Details
      </span>
      <v-spacer />
      <v-icon icon="mdi-arrow-right" size="small" color="teal-accent-3" />
    </v-card-actions>
  </v-card>
</template>

<style scoped>
.rocket-description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
