<script setup lang="ts">
import { useRoute } from 'vue-router'
import { ref, watch } from "vue"
import { useRockets } from '@/composables/useRockets'
import { getRocketById as fetchRocketFromApi } from "../services/RocketDetail"
import { type Rocket } from "../types/Rocket"
import RocketDetailCard from '@/components/RocketDetailCard.vue'

const route = useRoute()
const { getRocketById } = useRockets()

const rocket = ref<Rocket | null>(null)
const isLoading = ref(false)

watch(
  () => route.params.id,
  async (newId) => {
    if (!newId) return

    const inMemoryRocket = getRocketById(newId as string)
    if (inMemoryRocket) {
      rocket.value = inMemoryRocket
      return
    }

    isLoading.value = true
    rocket.value = null
    try {
      rocket.value = await fetchRocketFromApi(Number(newId))
    } catch {
      rocket.value = null
    } finally {
      isLoading.value = false
    }
  },
  { immediate: true }
)
</script>

<template>
  <div>
    <p v-if="isLoading">Loading rocket details...</p>

    <div v-else-if="rocket">
      <RocketDetailCard
        :rocket="rocket"
      />
    </div>

    <p v-else>Rocket not found (if this was a newly added rocket, refreshing cleared it).</p>
  </div>
</template>