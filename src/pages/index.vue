<template>
  <v-container class="py-8 py-md-12">
    <header class="d-flex flex-wrap align-end justify-space-between ga-4 mb-8">
      <div>
        <p class="text-overline text-primary mb-1">LAUNCH LIBRARY · SPACEX</p>
        <h1 class="text-h4 text-md-h3 font-weight-bold">Rocket directory</h1>
        <p class="text-body-1 text-medium-emphasis mt-2">Explore SpaceX launch vehicles and their configurations.</p>
      </div>
    </header>

    <v-text-field
      v-model="searchQuery"
      label="Search rockets"
      placeholder="Enter a rocket name..."
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      clearable
      max-width="520"
      class="mb-6"
      hide-details
    />

    <LoadingState v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchRockets" />
    <template v-else>
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-5">
        <p class="text-medium-emphasis mb-0">{{ filteredRockets.length }} rockets found</p>
        <RocketForm @add="addRocket" />
      </div>

      <v-row v-if="filteredRockets.length">
        <v-col v-for="rocket in filteredRockets" :key="rocket.id" cols="12" sm="6" lg="4">
          <RocketCard :rocket="rocket" @click="goToDetail(rocket.id)" />
        </v-col>
      </v-row>
      <div v-else class="empty-state text-center py-12">
        <v-icon size="56" color="medium-emphasis">mdi-rocket-off</v-icon>
        <h2 class="text-h6 mt-4">No rockets found</h2>
        <p class="text-medium-emphasis">Try another search keyword.</p>
      </div>
    </template>
  </v-container>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useRockets } from '@/composables/useRockets'
import RocketCard from '@/components/RocketCard.vue'
import RocketForm from '@/components/RocketForm.vue'
import LoadingState from '@/components/LoadingState.vue'
import ErrorState from '@/components/ErrorState.vue'

const router = useRouter()
const { loading, error, searchQuery, filteredRockets, fetchRockets, addRocket, hasFetched } = useRockets()

onMounted(() => {
  if (!hasFetched()) void fetchRockets()
})

function goToDetail(id: number) {
  void router.push(`/rockets/${id}`)
}
</script>

<style scoped>
header {
  position: relative;
  padding: 28px 32px;
  overflow: hidden;
  border-radius: 24px;
  background: #282828;
  color: #fff;
}

header::after {
  position: absolute;
  right: -44px;
  bottom: -100px;
  width: 230px;
  height: 230px;
  border: 32px solid rgba(255, 188, 37, 0.18);
  border-radius: 50%;
  content: '';
}

header > div {
  position: relative;
  z-index: 1;
}

header .text-primary {
  color: #ffbc25 !important;
  letter-spacing: 0.14em;
}

.empty-state {
  border: 1px dashed rgba(40, 40, 40, 0.24);
  border-radius: 16px;
  background: #fff;
}

@media (max-width: 600px) {
  header {
    padding: 24px 20px;
  }
}
</style>
