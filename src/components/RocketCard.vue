<template>
  <v-card class="rocket-card h-100" rounded="lg" variant="outlined" @click="$emit('click')" @keydown.enter="$emit('click')" tabindex="0">
    <v-img :src="rocket.image_url || undefined" height="210" cover>
      <template #placeholder><div class="image-placeholder"><v-icon size="48">mdi-rocket-launch</v-icon><span>Image unavailable</span></div></template>
      <template #error><div class="image-placeholder"><v-icon size="48">mdi-rocket-launch</v-icon><span>Image unavailable</span></div></template>
    </v-img>
    <v-card-title>{{ rocket.full_name || 'Unnamed Rocket' }}</v-card-title>
    <v-card-text class="description">{{ rocket.description || 'No description available.' }}</v-card-text>
    <v-card-actions><v-btn color="primary" variant="text">View details <v-icon end>mdi-arrow-right</v-icon></v-btn></v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import type { Rocket } from '@/types/rocket'

defineProps<{ rocket: Rocket }>()
defineEmits<{ click: [] }>()
</script>

<style scoped>
.rocket-card {
  cursor: pointer;
  overflow: hidden;
  border-top: 3px solid #ffbc25 !important;
  background: #fff;
  transition: transform 180ms ease, box-shadow 180ms ease;
}

.rocket-card:hover,
.rocket-card:focus-visible {
  transform: translateY(-4px);
  box-shadow: 0 12px 28px rgba(40, 40, 40, 0.14);
  outline: none;
}

.description {
  display: -webkit-box;
  min-height: 4.5em;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.image-placeholder {
  display: flex;
  height: 100%;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #f0eee8;
  color: #282828;
}
</style>
