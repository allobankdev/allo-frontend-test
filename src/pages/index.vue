<template>
  <v-container>
    <div class="d-flex flex-wrap align-center ga-4 mb-6">
      <h1 class="text-h4 flex-grow-1">
        SpaceX Rockets
      </h1>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        @click="showDialog = true"
      >
        Add rocket
      </v-btn>
    </div>

    <LoadingState
      v-if="store.status === 'loading'"
      message="Loading rockets..."
    />

    <ErrorState
      v-else-if="store.status === 'error'"
      :message="store.errorMessage"
      @retry="store.loadRockets()"
    />

    <template v-else>
      <v-text-field
        v-model="store.searchQuery"
        label="Filter rockets by name"
        prepend-inner-icon="mdi-magnify"
        clearable
        hide-details
        class="mb-6"
      />

      <v-row v-if="store.filteredRockets.length">
        <v-col
          v-for="rocket in store.filteredRockets"
          :key="rocket.id"
          cols="12"
          sm="6"
          md="4"
        >
          <RocketCard :rocket="rocket" />
        </v-col>
      </v-row>
      <p
        v-else
        class="text-center py-10"
      >
        No rockets match your filter.
      </p>
    </template>

    <AddRocketDialog
      v-model="showDialog"
      @save="store.addRocket"
    />
  </v-container>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRocketStore } from '@/stores/rockets'

const store = useRocketStore()
const showDialog = ref(false)

// Lifecycle: load once when the page mounts. Coming back from the detail page reuses the store.
onMounted(() => {
  if (store.status === 'idle') store.loadRockets()
})
</script>
