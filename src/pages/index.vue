<script lang="ts" setup>
import { addRocket, error, fetchRockets, initialized, loading, rockets } from '@/store/rocketStore';
import type { Rocket } from '@/types/rocket';
import { computed } from 'vue';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

function handleSelect(id: number) {
  router.push(`/rockets/${id}`);
}

onMounted(() => {
  if (!initialized.value) {
    fetchRockets();
  }
})

const showModal = ref(false);
function handleAddRocket(rocket: Rocket) {
  addRocket(rocket)
  showModal.value = false
}

const search = ref<string | null>('');
const filteredRockets = computed(() => {
  const keyword = (search.value ?? '').trim().toLowerCase()

  return rockets.value.filter(rocket =>
    (rocket.full_name ?? '').toLowerCase().includes(keyword)
  )
});

</script>
<template>
  <div v-if="loading">
    Loading rockets.... <v-progress-circular />
  </div>

  <div v-else-if="error">
    <p>{{ error }}</p>
    <button @click="fetchRockets">
      Refetch
    </button>
  </div>

  <div v-else>
    <v-text-field
      v-model="search"
      label="Search rockets"
      placeholder="Enter rocket name"
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      density="comfortable"
      clearable
      hide-details
      class="mb-4"
    />

    <v-btn
      class="mb-4"
      color="primary"
      prepend-icon="mdi-plus"
      @click="showModal = true"
    >
      Add Rocket
    </v-btn>

    <v-dialog
      v-model="showModal"
      max-width="600"
    >
      <v-card>
        <v-card-title>Add New Rocket</v-card-title>

        <v-card-text>
          <Form @submit="handleAddRocket" />
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn @click="showModal = false">
            Cancel
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <div :style="{ display: 'flex', gap: '5px', flexWrap: 'wrap' }">
      <RocketCard
        v-for="(rocket, index) in filteredRockets"
        :key="rocket.id"
        :rocket="rocket"
        :index="index"
        @select="handleSelect"
      />
    </div>
  </div>
</template>
