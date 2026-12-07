<template>
  <main class="rocket-page">
    <header class="page-header">
      <center><h1>SpaceX Rockets</h1> 
      <p>Explore SpaceX launch vehicles</p></center>
      
      <RocketForm @submit="handleAddRocket" />
      <RocketFilter />
    </header>
 
    <div v-if="loading" class="status">
      Loading rockets...
    </div>
 
    <div v-else-if="error" class="status error">
      <p>{{ error }}</p>
      <button @click="rocketStore.fetchRockets()">
        Retry
      </button>
    </div>
 
    <section v-else>
      <p class="total">
        Total Rockets: {{ totalRockets }}
      </p>

      <div v-if="rockets.length === 0" class="status">
        No rockets found.
      </div>

      <div v-else-if="filteredRockets.length === 0" class="status">
        No rockets match your search.
      </div>

      <div v-else class="rocket-grid">
        <RouterLink
          v-for="rocket in filteredRockets"
          :key="rocket.id"
          :to="{
            name: 'RocketDetail',
            params: { id: rocket.id }
          }"
          class="rocket-card"
        >
          <img
            v-if="rocket.image_url"
            :src="rocket.image_url"
            :alt="rocket.full_name || 'Rocket image'"
          />

          <div v-else class="image-placeholder">
            No Image Available
          </div>

          <div class="rocket-info">
            <h2>
              {{ rocket.full_name || 'Unknown Rocket' }}
            </h2>

            <p>
              {{ rocket.description || 'No description available.' }}
            </p>
          </div>
        </RouterLink>
      </div>
    </section>
  </main>
</template>

<script setup>
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useRocketStore } from '../stores/rocketStore'

import RocketFilter from '../components/RocketFilter.vue'
import RocketForm from '../components/RocketForm.vue'

const rocketStore = useRocketStore()

const { rockets, loading, error, totalRockets, filteredRockets } =
  storeToRefs(rocketStore)

onMounted(() => {
  rocketStore.fetchRockets()
})

const handleAddRocket = (rocketData) => {
  rocketStore.addRocket(rocketData)
}
</script>

<style scoped>
.rocket-page {
  width: min(1200px, calc(100% - 48px));
  margin-inline: auto;
  padding: 40px 0;
}

.page-header {
  margin-bottom: 32px;
}

.rocket-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.rocket-card {
  overflow: hidden;
  border: 1px solid #444;
  border-radius: 12px;
  color: inherit;
  text-decoration: none;
  transition: transform 0.2s;
}

.rocket-card:hover {
  transform: translateY(-4px);
}

.rocket-card img,
.image-placeholder {
  width: 100%;
  height: 190px;
  object-fit: cover;
}

.image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #333;
  color: #aaa;
}

.rocket-info {
  padding: 16px;
}

.rocket-info p {
  line-height: 1.6;
  color: #aaa;
}

.status {
  padding: 32px;
  text-align: center;
}

.error {
  color: #ef4444;
}

.error button {
  padding: 10px 20px;
  cursor: pointer;
}

.total {
  margin-bottom: 20px;
}

@media (max-width: 600px) {
  .rocket-page {
    padding: 24px 16px;
  }
}
/* Tablet */
@media (max-width: 1023px) {
  .rocket-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* Mobile */
@media (max-width: 600px) {
  .rocket-page {
    width: calc(100% - 32px);
    padding: 24px 0;
  }

  .rocket-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .rocket-card img,
  .image-placeholder {
    height: 200px;
  }

  .page-header h1 {
    font-size: 28px;
  }
}
</style>
