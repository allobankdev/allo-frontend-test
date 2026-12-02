<script setup lang="ts">
import NeoCard from '../base/NeoCard.vue';
</script>

<template>
  <NeoCard class="rocket-skeleton">
    <div class="rocket-skeleton__media pulse" />
    <div class="rocket-skeleton__content">
      <div class="rocket-skeleton__title pulse" />
      <div class="rocket-skeleton__line pulse" />
      <div class="rocket-skeleton__line rocket-skeleton__line--short pulse" />
    </div>
  </NeoCard>
</template>

<style scoped>
.rocket-skeleton {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
  background-color: var(--card-bg);
}

.rocket-skeleton__media {
  width: 100%;
  height: 200px;
  border: var(--neo-border);
  background-color: var(--skeleton-bg);
}

.rocket-skeleton__content {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.rocket-skeleton__title {
  height: 1.5rem;
  width: 70%;
  border: 2px solid var(--border-color);
  background-color: var(--skeleton-bg);
}

.rocket-skeleton__line {
  height: 0.95rem;
  width: 100%;
  border: 2px solid var(--border-color);
  background-color: var(--skeleton-bg);
}

.rocket-skeleton__line--short {
  width: 80%;
}

.pulse {
  animation: neo-pulse 1.4s ease-in-out infinite;
}

@keyframes neo-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.45;
  }
}
</style>
