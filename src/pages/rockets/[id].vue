<template>
  <v-container>
    <v-btn
      class="mb-4"
      prepend-icon="mdi-arrow-left"
      to="/"
      variant="text"
    >
      Back
    </v-btn>

    <AsyncState
      :error="error"
      :status="status"
      @retry="load"
    >
      <template #loading>
        <v-card aria-busy="true">
          <v-row no-gutters>
            <v-col
              cols="12"
              md="5"
            >
              <v-skeleton-loader
                height="320"
                type="image"
              />
            </v-col>
            <v-col
              cols="12"
              md="7"
            >
              <v-skeleton-loader type="heading, paragraph, list-item-two-line, list-item-two-line, list-item-two-line" />
            </v-col>
          </v-row>
        </v-card>
      </template>
      <v-card v-if="rocket">
        <v-row no-gutters>
          <v-col
            cols="12"
            md="5"
          >
            <RocketImage
              :alt="rocket.name"
              class="detail-image"
              :src="rocket.imageUrl"
            />
          </v-col>
          <v-col
            cols="12"
            md="7"
          >
            <v-card-title class="text-h5 text-wrap">
              {{ rocket.name }}
              <v-chip
                v-if="rocket.active !== null"
                class="ml-2"
                :color="rocket.active ? 'success' : 'grey'"
                size="small"
              >
                {{ rocket.active ? 'Active' : 'Retired' }}
              </v-chip>
            </v-card-title>
            <v-card-text>
              <p class="mb-4">
                {{ rocket.description || 'No description available.' }}
              </p>
              <v-list
                class="pa-0"
                density="compact"
                lines="one"
              >
                <v-list-item
                  subtitle="Cost per launch"
                  :title="formatCost(rocket.launchCost)"
                />
                <v-list-item
                  subtitle="Country"
                  :title="rocket.country || FALLBACK_TEXT"
                />
                <v-list-item
                  subtitle="First flight"
                  :title="formatDate(rocket.maidenFlight)"
                />
              </v-list>
            </v-card-text>
          </v-col>
        </v-row>
      </v-card>
    </AsyncState>
  </v-container>
</template>

<script lang="ts" setup>
  import { onMounted, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { NotFoundError } from '@/services/rocketApi'
  import { useRocketStore } from '@/stores/rockets'
  import { FALLBACK_TEXT, formatCost, formatDate } from '@/utils/format'
  import type { LoadStatus, Rocket } from '@/types/rocket'

  const route = useRoute()
  const store = useRocketStore()

  const rocket = ref<Rocket | null>(null)
  const status = ref<LoadStatus>('idle')
  const error = ref<string | null>(null)

  async function load () {
    const id = String(route.params.id)
    status.value = 'loading'
    error.value = null
    try {
      const result = await store.getRocket(id)
      if (id !== String(route.params.id)) {
        return
      }
      rocket.value = result
      status.value = 'success'
    } catch (e) {
      if (id !== String(route.params.id)) {
        return
      }
      error.value = e instanceof NotFoundError
        ? 'Rocket not found.'
        : (e instanceof Error ? e.message : 'Something went wrong')
      status.value = 'error'
    }
  }

  onMounted(load)
  watch(() => route.params.id, load)
</script>

<style scoped>
.detail-image {
  height: 320px;
}

@media (min-width: 960px) {
  .detail-image {
    height: 100%;
    min-height: 360px;
  }
}
</style>
