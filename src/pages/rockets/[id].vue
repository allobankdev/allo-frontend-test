
<template>
  <v-container class="py-8">
    <v-btn
      to="/"
      prepend-icon="mdi-arrow-left"
      variant="text"
      class="mb-6"
    >
      Back to rockets
    </v-btn>

    <AppLoader
      v-if="loading"
      message="Loading rocket details..."
    />

    <AppError
      v-else-if="error"
      :message="error"
      @retry="loadRocket"
    />

    <AppEmpty
      v-else-if="!rocket"
      title="Rocket not found"
      message="The requested rocket could not be found."
    />

    <RocketDetails
      v-else
      :rocket="rocket"
    />
  </v-container>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import { useRockets } from '@/composables/useRockets';

import RocketDetails from '@/components/rocket/RocketDetails.vue';

import AppLoader from '@/components/common/AppLoader.vue';
import AppError from '@/components/common/AppError.vue';
import AppEmpty from '@/components/common/AppEmpty.vue';

import type { Rocket } from '@/types/rocket';

const route = useRoute();

const {
  error: apiError,
  getRocketById,
} = useRockets();

const rocket = ref<Rocket | undefined>();

const loading = ref(false);

const error = ref<string | null>(null);


let requestSequence = 0;

async function loadRocket() {
  const currentRequest = ++requestSequence;

  const id = String(
  (route.params as { id: string }).id
  );

  rocket.value = undefined;
  error.value = null;
  loading.value = true;

  try {
    const result = await getRocketById(id);

    if (currentRequest !== requestSequence) {
      return;
    }

    rocket.value = result;

    if (!result && apiError.value) {
      error.value = apiError.value;
    }
  } catch (err) {
    console.error('Failed to load rocket:', err);

    if (currentRequest === requestSequence) {
      error.value = 'Unable to load rocket details.';
    }
  } finally {
    if (currentRequest === requestSequence) {
      loading.value = false;
    }
  }
}

watch(
  () => (route.params as { id: string }).id,
  () => {
    loadRocket();
  },
  { immediate: true },
);
</script>
