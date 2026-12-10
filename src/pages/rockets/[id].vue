<script lang="ts" setup>
import { error, loading, rocketDetail, fetchRocketDetail, rockets } from '@/store/rocketStore';
import { formatCountry, formatNumber } from '@/utils/formatters';
import { computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';


const route = useRoute();

const rocketId = computed(() => Number(route.params.id));



const existingRocket = computed(() => {
    return rockets.value.find(rocket => rocket.id === rocketId.value);
});


onMounted(() => {
    if (!existingRocket.value) {
        fetchRocketDetail(rocketId.value);
    }
});

const displayedRocket = computed(() => {
    return existingRocket.value ??
        (rocketDetail.value?.id === rocketId.value
            ? rocketDetail.value
            : null);
});





</script>
<template>
  <div v-if="loading && !displayedRocket">
    Loading detail...
    <v-progress-circular indeterminate />
  </div>

  <div v-else-if="error && !displayedRocket">
    <p>{{ error }}</p>

    <button @click="fetchRocketDetail(rocketId)">
      Refetch
    </button>
  </div>

  <div v-else-if="displayedRocket">
    <div
      :style="{ display: 'flex', flexDirection: 'column', gap: '5px', padding: '4px', alignItems: 'center', backgroundColor: 'lightgrey', color: 'grey', width: '100%' }"
    >
      <div>Rocket Name: {{ displayedRocket?.full_name || 'Unknown Rocket' }}</div>
      <Image
        :src="displayedRocket?.image_url"
        :alt="displayedRocket?.full_name"
      />
      <div>Country: {{ formatCountry(displayedRocket?.manufacturer?.country_code) || 'N/A' }}</div>
      <div>First Flight: {{ displayedRocket?.maiden_flight || 'No Data Available' }}</div>
      <div>
        Cost Per Launch: {{ (displayedRocket?.launch_cost) ?
          `${formatNumber(Number(displayedRocket?.launch_cost))}` :
          'Not Specified'
        }}
      </div>
      <div>Description: {{ displayedRocket?.description || 'Description not yet available' }}</div>
    </div>
  </div>
  <div v-else>
    Rocket not found.
  </div>
  <router-link to="/">
    Go To Rockets List
  </router-link>
</template>
