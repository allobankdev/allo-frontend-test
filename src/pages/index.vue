<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'

import RocketCard from '@/components/RocketCard.vue'
import AddRocketDialog from '@/components/AddRocketDialog.vue'
import { useRocketStore } from '@/stores/rocketStore'

const rocketStore = useRocketStore()

const {
  loading,
  error,
  allRockets,
  filteredRockets,
  searchQuery,
} = storeToRefs(rocketStore)

onMounted(() => {
  void rocketStore.loadRockets()
})

function retry() {
  void rocketStore.loadRockets(true)
}
</script>

<template>
  <div class="rocket-page">
    <!-- Navigation -->
    <v-toolbar
      color="#0f172a"
      height="72"
    >
      <v-container class="d-flex align-center">
        <v-icon
          color="#7dd3fc"
          size="32"
          class="mr-3"
        >
          mdi-rocket-launch
        </v-icon>

        <span class="brand-title">
          SPACEX EXPLORER
        </span>

        <v-spacer />

        <span class="d-none d-sm-inline text-grey-lighten-1">
          Rocket Catalog
        </span>
      </v-container>
    </v-toolbar>

    <!-- Hero Section -->
    <section class="hero-section">
      <v-container class="py-12">
        <p class="eyebrow mb-4">
          EXPLORE SPACE TECHNOLOGY
        </p>

        <h1 class="hero-title mb-4">
          Beyond the Earth.
        </h1>

        <p class="hero-description">
          Discover SpaceX launch vehicles and explore
          the technology behind space exploration.
        </p>

        <v-row class="mt-8">
          <v-col
            cols="12"
            sm="4"
          >
            <div class="stat-card">
              <p>Total Rockets</p>

              <h2>{{ allRockets.length }}</h2>
            </div>
          </v-col>

          <v-col
            cols="12"
            sm="4"
          >
            <div class="stat-card">
              <p>Manufacturer</p>

              <h2>SpaceX</h2>
            </div>
          </v-col>

          <v-col
            cols="12"
            sm="4"
          >
            <div class="stat-card">
              <p>Data Source</p>

              <h2>LL2 API</h2>
            </div>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <!-- Rocket Catalog -->
    <v-container class="py-10">
      <h2 class="text-h4 font-weight-bold mb-2">
        Explore Rockets
      </h2>

      <p class="text-medium-emphasis mb-6">
        Browse and discover SpaceX launch vehicles.
      </p>

      <!-- Search -->
      <v-row
        class="mb-6"
        align="center"
      >
        <v-col
          cols="12"
          sm="9"
          md="10"
        >
          <v-text-field
            v-model="searchQuery"
            label="Search rockets"
            placeholder="Search by name or description"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            rounded="lg"
            clearable
            hide-details
          />
        </v-col>

        <v-col
          cols="12"
          sm="3"
          md="2"
          class="d-flex justify-end"
        >
          <AddRocketDialog />
        </v-col>
      </v-row>

      <!-- Loading State -->
      <div
        v-if="loading"
        class="text-center py-16"
        role="status"
      >
        <v-progress-circular
          indeterminate
          color="primary"
          size="60"
          width="5"
        />

        <p class="mt-4">
          Loading rockets...
        </p>
      </div>

      <!-- Error State -->
      <v-alert
        v-else-if="error"
        type="error"
        variant="tonal"
        rounded="lg"
        class="my-6"
      >
        <div class="font-weight-bold mb-2">
          Unable to load rockets
        </div>

        <p>{{ error }}</p>

        <v-btn
          class="mt-4"
          color="error"
          variant="outlined"
          prepend-icon="mdi-refresh"
          @click="retry"
        >
          Retry
        </v-btn>
      </v-alert>

      <!-- Success State -->
      <template v-else>
        <p class="text-medium-emphasis mb-4">
          Showing {{ filteredRockets.length }}
          of {{ allRockets.length }} rockets
        </p>

        <!-- Empty State -->
        <div
          v-if="filteredRockets.length === 0"
          class="text-center py-16"
        >
          <v-icon
            size="64"
            color="grey"
          >
            mdi-rocket-launch-outline
          </v-icon>

          <h3 class="mt-4">
            No rockets found
          </h3>

          <p class="text-medium-emphasis mt-2">
            Try a different search keyword.
          </p>

          <v-btn
            v-if="searchQuery"
            variant="text"
            color="primary"
            class="mt-4"
            @click="searchQuery = ''"
          >
            Clear Search
          </v-btn>
        </div>

        <!-- Rocket Grid -->
        <v-row v-else>
          <v-col
            v-for="rocket in filteredRockets"
            :key="rocket.id"
            cols="12"
            sm="6"
            md="4"
            class="d-flex"
          >
            <RocketCard
              :rocket="rocket"
              class="w-100"
            />
          </v-col>
        </v-row>
      </template>
    </v-container>

    <!-- Footer -->
    <footer class="page-footer">
      <v-container class="text-center py-6">
        <p>SpaceX Explorer</p>

        <p class="text-caption mt-2">
          Data provided by The Space Devs —
          Launch Library 2
        </p>
      </v-container>
    </footer>
  </div>
</template>

<style scoped>
.rocket-page {
  min-height: 100vh;
}

.brand-title {
  color: white;
  font-weight: 700;
  letter-spacing: 2px;
  font-size: 16px;
}

.hero-section {
  background:
    radial-gradient(
      ellipse at top right,
      #1e3a5f,
      transparent 65%
    ),
    #0f172a;
  color: white;
}

.eyebrow {
  color: #7dd3fc;
  letter-spacing: 3px;
  font-size: 12px;
  font-weight: 600;
}

.hero-title {
  font-size: clamp(38px, 6vw, 64px);
  font-weight: 800;
  line-height: 1.15;
}

.hero-description {
  color: #94a3b8;
  max-width: 600px;
  font-size: 17px;
  line-height: 1.7;
}

.stat-card {
  padding: 24px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid #334155;
  border-radius: 12px;
}

.stat-card p {
  color: #94a3b8;
  font-size: 14px;
  margin-bottom: 8px;
}

.stat-card h2 {
  font-size: 28px;
  font-weight: 700;
}

.page-footer {
  background: #0f172a;
  color: #94a3b8;
}
</style>