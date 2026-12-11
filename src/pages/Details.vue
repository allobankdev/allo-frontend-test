<script setup lang="ts">
import { useRoute } from "vue-router"
import { ref, watch } from "vue"
import { storeToRefs } from "pinia"
import { useRocketStore } from "../stores/useStores"
import { type Rocket } from "../types/Rocket"
import RocketDetailCard from "@/components/RocketDetailCard.vue"

const route = useRoute()
const store = useRocketStore()

const { isLoading } = storeToRefs(store)

const rocket = ref<Rocket | null>(null)

watch(
  () => route.params.id,
  async (rawId) => {
    const id = Array.isArray(rawId) ? rawId[0] : rawId
    if (!id) return

    const existing = store.getRocketById(id)
    if (existing) {
      rocket.value = existing
      return
    }

    if (store.rockets.length === 0) {
      await store.loadRockets()
    }

    rocket.value = store.getRocketById(id) ?? null
  },
  { immediate: true }
)
</script>

<template>
  <div>
    <p v-if="isLoading">Loading rocket details...</p>

    <div v-else-if="rocket">
      <RocketDetailCard :rocket="rocket" />
    </div>

    <p v-else>
      Rocket not found (if this was a newly added rocket, refreshing cleared it).
    </p>
  </div>
</template>