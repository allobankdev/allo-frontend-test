<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useDisplay } from 'vuetify'
import { useRocketStore } from '@/stores/rocketStore'
import AsyncState from '@/components/AsyncState.vue'
import RocketCard from '@/components/RocketCard.vue'
import RocketFilter from '@/components/RocketFilter.vue'
import AddRocketDialog from '@/components/AddRocketDialog.vue'

const store = useRocketStore()
const { status, errorMessage, search, filteredRockets } = storeToRefs(store)
const { xs } = useDisplay()
const showAdd = ref(false)

onMounted(() => {
  if (status.value === 'idle') store.fetchRockets()
})
</script>

<template>
  <div class="d-flex align-center ga-3 mb-6">
    <div class="flex-grow-1">
      <RocketFilter v-model="search" />
    </div>

    <!-- Mobile: icon-only round button -->
    <v-btn
      v-if="xs"
      color="primary"
      icon="mdi-plus"
      size="large"
      aria-label="Add rocket"
      @click="showAdd = true"
    />

    <!-- Desktop: full button with label -->
    <v-btn
      v-else
      color="primary"
      size="large"
      prepend-icon="mdi-plus"
      @click="showAdd = true"
    >
      Add rocket
    </v-btn>
  </div>

  <AsyncState
    :loading="status === 'loading'"
    :error="errorMessage"
    @retry="store.fetchRockets()"
  >
    <v-row v-if="filteredRockets.length">
      <v-col
        v-for="rocket in filteredRockets"
        :key="rocket.id"
        cols="12"
        sm="6"
        md="4"
        lg="3"
      >
        <RocketCard :rocket="rocket" />
      </v-col>
    </v-row>
    <v-empty-state
      v-else
      icon="mdi-rocket-launch-outline"
      title="No rockets found"
    />
  </AsyncState>

  <AddRocketDialog
    v-model="showAdd"
    @submit="store.addRocket"
  />
</template>