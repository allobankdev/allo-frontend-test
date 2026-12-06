<template>
  <v-container class="py-8">
    <!-- Page heading -->
    <div class="d-flex flex-column flex-sm-row justify-space-between align-sm-center ga-4 mb-8">
      <div>
        <h1 class="text-h4 font-weight-bold">
          SpaceX Rockets
        </h1>

        <p class="text-body-1 text-medium-emphasis mt-2">
          Explore SpaceX launch vehicles.
        </p>
      </div>

      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        @click="dialog = true"
      >
        Add rocket
      </v-btn>
    </div>

    <v-row class="align-center mb-4">
      <v-col cols="12" md="6">
        <RocketFilter />
      </v-col>

      <v-col cols="12" md="6" class="text-md-end">
        <span class="text-body-2 text-medium-emphasis">
          {{ filteredRockets.length }} rockets displayed
        </span>
      </v-col>
    </v-row>

    <AppLoader
      v-if="loading && rockets.length === 0"
      message="Loading SpaceX rockets..."
    />

    <AppError
      v-else-if="error && rockets.length === 0"
      :message="error"
      @retry="retryFetch"
    />

    <RocketList
      v-else
      :rockets="filteredRockets"
    />

    <v-dialog
      v-model="dialog"
      max-width="600"
      persistent
      scrollable
    >
      <v-card rounded="lg">
        <v-card-title class="text-h6 pa-5">
          Add a rocket
        </v-card-title>

        <v-divider />

        <v-card-text class="pa-5">
          <RocketForm
            @cancel="dialog = false"
            @added="handleRocketAdded"
          />
        </v-card-text>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { useRockets } from '@/composables/useRockets';

import RocketFilter from '@/components/rocket/RocketFilter.vue';
import RocketList from '@/components/rocket/RocketList.vue';
import RocketForm from '@/components/rocket/RocketForm.vue';

import AppLoader from '@/components/common/AppLoader.vue';
import AppError from '@/components/common/AppError.vue';

const {
  rockets,
  loading,
  error,
  filteredRockets,
  fetchRockets,
  retryFetch,
} = useRockets();

const dialog = ref(false);

function handleRocketAdded() {
  dialog.value = false;
}

onMounted(() => {
  fetchRockets();
});
</script>