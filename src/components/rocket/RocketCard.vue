<template>
  <v-card 
    class="d-flex flex-column h-100"
    link
    @click="emit('select', rocket.id)"
    >
    <RocketImage 
      :alt="rocket.name"
      :src="rocket.imageUrl"
    />

    <v-card-item>
      <v-card-title class="text-wrap">
        {{  rocket.name  }}
      </v-card-title>
    </v-card-item>

    <v-card-text
      class="rocket-card_description flex-grow-1"
      :class="{ 'font-italic text-medium-emphasis': !rocket.description }"
    >
      {{  rocket.description ?? 'No description available'  }}
    </v-card-text>

    <v-card-actions>
      <v-spacer />
      <v-btn
        append-icon="mdi-chevron-right"
        color="primary"
        variant="text"
    >
      View details  
    </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script lang="ts" setup>
import RocketImage  from './RocketImage.vue'
  import type { Rocket } from '@/types/rocket'

defineProps<{ rocket: Rocket }>()
const emit = defineEmits<{ select: [id: string] }>()
</script>

<style scoped>
.rocket-card_description {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>