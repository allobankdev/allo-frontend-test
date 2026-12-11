<script setup lang="ts">
import { useRoute } from 'vue-router'
import { ref, watch } from "vue"
import { useRockets } from '@/composables/useRockets'
import { getRocketById as fetchRocketFromApi } from "../services/RocketDetail"
import { type Rocket } from "../types/Rocket"

const route = useRoute()
const { getRocketById } = useRockets()

const rocket = ref<Rocket | null>(null)
const isLoading = ref(false)

function getDriveImageUrl(url: string): string {
  if (!url) return ""
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)|[?&]id=([a-zA-Z0-9_-]+)/)
  const fileId = match?.[1] || match?.[2]
  return fileId ? `https://lh3.googleusercontent.com/d/${fileId}=w1000` : url
}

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
      <h1>{{ rocket.full_name }}</h1>
      <p><strong>Launch Cost:</strong> {{ rocket.launch_cost && rocket.launch_cost != '' ? rocket.launch_cost : "N/A" }}</p>
      <p><strong>Country of Origin:</strong> {{ rocket.manufacturer.country_code && rocket.manufacturer.country_code != '' ? rocket.launch_cost : "N/A" }}</p>
      <p><strong>First Flight:</strong> {{ rocket.maiden_flight && rocket.maiden_flight != '' ? rocket.maiden_flight : "N/A" }}</p>
      <p>{{ rocket.description }}</p>
      <img
        v-if="rocket.image_url"
        :src="getDriveImageUrl(rocket.image_url)"
        :alt="rocket.name"
        class="detail-image"
      />
    </div>

    <p v-else>Rocket not found (if this was a newly added rocket, refreshing cleared it).</p>
  </div>
</template>

<style scoped>
.detail-image {
  max-width: 500px;
  width: 100%;
  border-radius: 10px;
  display: block;
  margin-top: 16px;
}
</style>