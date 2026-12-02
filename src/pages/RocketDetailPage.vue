<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { fetchRocketById } from '../api/rockets';
import NeoButton from '../components/base/NeoButton.vue';
import NeoCard from '../components/base/NeoCard.vue';
import type { Rocket } from '../types/rocket';

const props = defineProps<{
  id: string;
}>();

const rocket = ref<Rocket | null>(null);
const isLoading = ref(false);
const error = ref<string | null>(null);

async function loadRocket(): Promise<void> {
  isLoading.value = true;
  error.value = null;

  try {
    rocket.value = await fetchRocketById(props.id);
  } catch (err) {
    error.value =
      err instanceof Error ? err.message : 'Failed to fetch rocket details';
  } finally {
    isLoading.value = false;
  }
}

onMounted(() => {
  loadRocket();
});
</script>

<template>
  <main class="rocket-detail-page">
    <div class="rocket-detail-page__nav">
      <RouterLink to="/" class="rocket-detail-page__back-link">
        <NeoButton>← Back to List</NeoButton>
      </RouterLink>
    </div>

    <NeoCard v-if="isLoading" class="rocket-detail-page__state">
      <p class="rocket-detail-page__message">Memuat detail roket...</p>
    </NeoCard>

    <NeoCard v-else-if="error" class="rocket-detail-page__state">
      <p class="rocket-detail-page__message">{{ error }}</p>
      <NeoButton @click="loadRocket">Retry</NeoButton>
    </NeoCard>

    <NeoCard v-else-if="rocket" class="rocket-detail-page__card">
      <div class="rocket-detail-page__media">
        <img
          v-if="rocket.image_url"
          :src="rocket.image_url"
          :alt="rocket.full_name"
          class="rocket-detail-page__image"
        />
        <div v-else class="rocket-detail-page__placeholder">
          <span>No Image</span>
        </div>
      </div>

      <div class="rocket-detail-page__body">
        <h1 class="rocket-detail-page__title">{{ rocket.full_name }}</h1>
        <p class="rocket-detail-page__description">
          {{ rocket.description || 'No description available.' }}
        </p>

        <dl class="rocket-detail-page__specs">
          <div class="rocket-detail-page__spec-item">
            <dt>Biaya Peluncuran</dt>
            <dd>{{ rocket.launch_cost || 'N/A' }}</dd>
          </div>
          <div class="rocket-detail-page__spec-item">
            <dt>Negara</dt>
            <dd>{{ rocket.manufacturer?.country_code || 'N/A' }}</dd>
          </div>
          <div class="rocket-detail-page__spec-item">
            <dt>Penerbangan Pertama</dt>
            <dd>{{ rocket.maiden_flight || 'N/A' }}</dd>
          </div>
        </dl>
      </div>
    </NeoCard>
  </main>
</template>

<style scoped>
.rocket-detail-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  color: var(--text-color);
}

.rocket-detail-page__nav {
  margin-bottom: 1.5rem;
}

.rocket-detail-page__back-link {
  text-decoration: none;
}

.rocket-detail-page__state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
}

.rocket-detail-page__message {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 700;
}

.rocket-detail-page__card {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  background-color: var(--card-bg);
  color: var(--text-color);
}

.rocket-detail-page__media {
  width: 100%;
  height: 360px;
  border: var(--neo-border);
  overflow: hidden;
  background-color: #d4d4d4;
}

.rocket-detail-page__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.rocket-detail-page__placeholder {
  width: 100%;
  height: 100%;
  background-color: #d4d4d4;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 1.25rem;
  color: #404040;
  text-transform: uppercase;
}

.rocket-detail-page__body {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.rocket-detail-page__title {
  margin: 0;
  font-size: 2rem;
  font-weight: 900;
  line-height: 1.15;
}

.rocket-detail-page__description {
  margin: 0;
  font-size: 1rem;
  line-height: 1.6;
}

.rocket-detail-page__specs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin: 0;
}

.rocket-detail-page__spec-item {
  padding: 1rem;
  background-color: var(--neo-bg);
  border: var(--neo-border);
  box-shadow: var(--neo-shadow-sm);
}

.rocket-detail-page__spec-item dt {
  font-size: 0.85rem;
  font-weight: 700;
  text-transform: uppercase;
  margin-bottom: 0.35rem;
}

.rocket-detail-page__spec-item dd {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 800;
}

@media (max-width: 640px) {
  .rocket-detail-page {
    padding: 1.25rem 1rem;
  }

  .rocket-detail-page__media {
    height: 220px;
  }

  .rocket-detail-page__specs {
    grid-template-columns: 1fr;
  }
}
</style>
