<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRocketStore } from "@/stores/rocketStores";
import LoadingState from "@/components/LoadingState.vue";
import ErrorState from "@/components/ErrorState.vue";
import RocketFilter from "@/components/RocketFilter.vue";
import RocketCard from "@/components/RocketCard.vue";
import AddRocketDialog from "@/components/AddRocketDialog.vue";

const { state, filteredRockets, loadRockets, addRocket } = useRocketStore();
const isAddDialogOpen = ref(false);

onMounted(() => {
  loadRockets();
});
</script>

<template>
  <v-container class="py-8" max-width="1200">
    <!-- Header -->
    <div class="d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold">SpaceX Rockets</h1>
        <p class="text-body-2 text-medium-emphasis mt-1">
          Explore SpaceX launch vehicles, specifications, and flight history
        </p>
      </div>

      <v-btn
        style="border-radius: 20px"
        color="primary"
        prepend-icon="mdi-plus"
        size="large"
        @click="isAddDialogOpen = true"
      >
        Add Rocket
      </v-btn>
    </div>

    <!-- Loading State -->
    <LoadingState v-if="state.isLoading" />

    <!-- Error State -->
    <ErrorState
      v-else-if="state.error"
      :message="state.error"
      @retry="loadRockets(true)"
    />

    <!-- Success State -->
    <template v-else>
      <RocketFilter
        v-model:search-query="state.searchQuery"
        v-model:status-filter="state.statusFilter"
      />

      <v-alert
        v-if="filteredRockets.length === 0"
        type="info"
        variant="tonal"
        class="mt-4"
      >
        No rockets match your current search or filter criteria.
      </v-alert>

      <v-row v-else>
        <v-col
          v-for="rocket in filteredRockets"
          :key="rocket.id"
          cols="12"
          sm="6"
          md="4"
        >
          <RocketCard :rocket="rocket" />
        </v-col>
      </v-row>
    </template>

    <!-- Add Rocket Modal -->
    <AddRocketDialog v-model="isAddDialogOpen" @submit="addRocket" />
  </v-container>
</template>
