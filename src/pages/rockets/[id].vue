<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useRocketStore } from "@/stores/rocketStores";
import type { Rocket } from "@/types/rocket";
import {
  DEFAULT_ROCKET_IMAGE,
  formatCurrency,
  formatDate,
  getSafeCountry,
  getSafeDescription,
} from "@/utils/formatters";
import LoadingState from "@/components/LoadingState.vue";
import ErrorState from "@/components/ErrorState.vue";

const route = useRoute();
const { getRocketDetail } = useRocketStore();

const rocket = ref<Rocket | null>(null);
const isLoading = ref(false);
const error = ref<string | null>(null);
const imgSrc = ref(DEFAULT_ROCKET_IMAGE);

const rocketId = computed(() => Number((route.params as { id: string }).id));

async function fetchDetail() {
  if (Number.isNaN(rocketId.value)) {
    error.value = "Invalid rocket ID.";
    return;
  }

  isLoading.value = true;
  error.value = null;

  try {
    const data = await getRocketDetail(rocketId.value);
    rocket.value = data;
    imgSrc.value = data.image_url || DEFAULT_ROCKET_IMAGE;
  } catch (err) {
    error.value =
      err instanceof Error ? err.message : "Failed to load rocket details.";
  } finally {
    isLoading.value = false;
  }
}

function handleImageError() {
  imgSrc.value = DEFAULT_ROCKET_IMAGE;
}

onMounted(fetchDetail);
watch(rocketId, fetchDetail);
</script>

<template>
  <v-container class="py-8" max-width="960">
    <v-btn to="/" prepend-icon="mdi-arrow-left" variant="text" class="mb-6">
      Back to Rocket List
    </v-btn>

    <LoadingState v-if="isLoading" message="Loading rocket details..." />

    <ErrorState v-else-if="error" :message="error" @retry="fetchDetail" />

    <v-card v-else-if="rocket" rounded="lg" overflow-hidden>
      <v-row no-gutters>
        <v-col cols="12" md="5">
          <v-img
            :src="imgSrc"
            height="100%"
            min-height="320"
            cover
            class="bg-grey-darken-3"
            @error="handleImageError"
          />
        </v-col>

        <v-col cols="12" md="7" class="pa-6 pa-md-8">
          <div class="d-flex align-center flex-wrap ga-2 mb-3">
            <v-chip
              :color="rocket.active ? 'success' : 'grey-darken-1'"
              size="small"
            >
              {{ rocket.active ? "Active" : "Retired" }}
            </v-chip>
            <v-chip v-if="rocket.isLocal" color="info" size="small">
              Added Locally
            </v-chip>
          </div>

          <h1 class="text-h4 font-weight-bold mb-4">
            {{ rocket.full_name || rocket.name || "Unnamed Rocket" }}
          </h1>

          <p class="text-body-1 text-medium-emphasis mb-6">
            {{ getSafeDescription(rocket.description) }}
          </p>

          <v-divider class="mb-6" />

          <v-row>
            <v-col cols="12" sm="4">
              <div class="text-caption text-medium-emphasis mb-1">
                Cost per Launch
              </div>
              <div class="text-subtitle-1 font-weight-bold">
                {{ formatCurrency(rocket.launch_cost) }}
              </div>
            </v-col>

            <v-col cols="12" sm="4">
              <div class="text-caption text-medium-emphasis mb-1">Country</div>
              <div class="text-subtitle-1 font-weight-bold">
                {{ getSafeCountry(rocket.manufacturer?.country_code) }}
              </div>
            </v-col>

            <v-col cols="12" sm="4">
              <div class="text-caption text-medium-emphasis mb-1">
                First Flight
              </div>
              <div class="text-subtitle-1 font-weight-bold">
                {{ formatDate(rocket.maiden_flight) }}
              </div>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>
