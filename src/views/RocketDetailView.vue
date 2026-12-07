<template>
  <main class="detail-page">
   
    <RouterLink to="/" class="back-link">
      <span class="back-arrow" aria-hidden="true">&larr;</span>
      <span>Back to Rockets</span>
    </RouterLink>

    <div v-if="detailLoading" class="status">
      Loading rocket detail...
    </div>

    <div v-else-if="detailError" class="status error">
      <p>{{ detailError }}</p>

      <button @click="loadRocketDetail">
        Retry
      </button>
    </div>

    <div v-else-if="selectedRocket" class="detail-container">

      <div class="rocket-image">
        <img
          v-if="selectedRocket.image_url"
          :src="selectedRocket.image_url"
          :alt="selectedRocket.full_name || 'Rocket image'"
        />

        <div v-else class="image-placeholder">
          No Image Available
        </div>
      </div>

      <section class="rocket-content">
        <h1>
          {{ selectedRocket.full_name || 'Unknown Rocket' }}
        </h1>

        <p class="description">
          {{ selectedRocket.description || 'No description available.' }}
        </p>

        <div class="detail-grid">

          <div class="detail-item">
            <span>Cost per Launch</span>
            <strong>
              {{ formatCost(selectedRocket.launch_cost) }}
            </strong>
          </div>

          <div class="detail-item">
            <span>Country</span>
            <strong>
              {{ country || 'Not available' }}
            </strong>
          </div>

          <div class="detail-item">
            <span>First Flight</span>
            <strong>
              {{ selectedRocket.maiden_flight || 'Not available' }}
            </strong>
          </div>

        </div>
      </section>
    </div>

    <div v-else class="status">
      Rocket not found.
    </div>
  </main>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useRocketStore } from '../stores/rocketStore'

const route = useRoute()
const rocketStore = useRocketStore()

const {
  selectedRocket,
  detailLoading,
  detailError,
} = storeToRefs(rocketStore)

const rocketId = computed(() => route.params.id)

const loadRocketDetail = () => {
  rocketStore.fetchRocketById(rocketId.value)
}

onMounted(() => {
  loadRocketDetail()
})
 
watch(rocketId, () => {
  loadRocketDetail()
})

const country = computed(() => {
  return selectedRocket.value?.manufacturer?.country_code || null
})

const formatCost = (cost) => {
  if (cost == null) return 'Not available'

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(cost)
}
</script>

<style scoped>
.detail-page {
  max-width: 1000px;
  margin: 0 auto;
  padding: 40px 24px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 30px;
  padding: 10px 15px;
  border: 1px solid #374151;
  border-radius: 9px;
  background: #1f2937;
  color: #e5e7eb;
  font-weight: 600;
  text-decoration: none;
  transition:
    background-color 0.2s,
    border-color 0.2s,
    color 0.2s,
    transform 0.2s;
}

.back-link:hover {
  border-color: #60a5fa;
  background: #26364d;
  color: #fff;
  transform: translateX(-2px);
}

.back-link:focus-visible {
  outline: 2px solid #60a5fa;
  outline-offset: 3px;
}

.back-arrow {
  color: #60a5fa;
  font-size: 18px;
  line-height: 1;
}

.detail-container {
  overflow: hidden;
  border: 1px solid #444;
  border-radius: 14px;
}

.rocket-image img,
.image-placeholder {
  width: 100%;
  height: 380px;
  object-fit: cover;
}

.image-placeholder {
  display: flex;
  justify-content: center;
  align-items: center;
  background: #333;
  color: #aaa;
}

.rocket-content {
  padding: 28px;
}

.rocket-content h1 {
  margin-bottom: 16px;
}

.description {
  color: #aaa;
  line-height: 1.8;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px;
  background: #252525;
  border-radius: 10px;
}

.detail-item span {
  color: #aaa;
  font-size: 14px;
}

.status {
  padding: 40px;
  text-align: center;
}

.error {
  color: #ef4444;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

@media (max-width: 768px) {
  .detail-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .detail-page {
    padding: 24px 16px;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .rocket-image img,
  .image-placeholder {
    height: 230px;
  }

  .rocket-content {
    padding: 18px;
  }

  .rocket-content h1 {
    font-size: 24px;
  }
}
</style>
