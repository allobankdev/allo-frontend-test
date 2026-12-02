<script setup lang="ts">
import NeoCard from '../base/NeoCard.vue';
import type { Rocket } from '../../types/rocket';

defineProps<{
  rocket: Rocket;
}>();
</script>

<template>
  <NeoCard interactive class="rocket-card">
    <div class="rocket-card__media">
      <img
        v-if="rocket.image_url"
        :src="rocket.image_url"
        :alt="rocket.full_name"
        class="rocket-card__image"
      />
      <div v-else class="rocket-card__placeholder">
        <span>No Image</span>
      </div>
    </div>

    <div class="rocket-card__content">
      <h2 class="rocket-card__title">{{ rocket.full_name }}</h2>
      <p class="rocket-card__description">
        {{ rocket.description || 'No description available.' }}
      </p>
    </div>
  </NeoCard>
</template>

<style scoped>
.rocket-card {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
  background-color: var(--card-bg);
  color: var(--text-color);
}

.rocket-card__media {
  width: 100%;
  height: 200px;
  border: var(--neo-border);
  overflow: hidden;
  background-color: #d4d4d4;
}

.rocket-card__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.rocket-card__placeholder {
  width: 100%;
  height: 100%;
  background-color: #d4d4d4;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: #404040;
  text-transform: uppercase;
}

.rocket-card__content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.rocket-card__title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
  line-height: 1.2;
}

.rocket-card__description {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
