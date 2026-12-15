<template>
  <v-container class="py-6">
    <v-btn
      class="mb-4"
      prepend-icon="mdi-arrow-left"
      variant="text"
      @click="router.push('/')"
    >
      Back to Rocket List
    </v-btn>

    <StateFeedback
      v-if="store.detailStatus === 'loading'"
      loading-message="Loading rocket details..."
      status="loading"
    />

    <StateFeedback
      v-else-if="store.detailStatus === 'error'"
      :error-message="store.detailError"
      status="error"
      @retry="retryLoad"
    />

    <v-card
      v-else-if="store.selectedRocket"
      border
      class="overflow-hidden"
      rounded="lg"
    >
      <v-row no-gutters>
        <v-col
          cols="12"
          md="5"
        >
          <v-img
            v-if="store.selectedRocket.imageUrl && !imageBroken"
            :alt="store.selectedRocket.fullName"
            cover
            height="100%"
            min-height="320"
            :src="store.selectedRocket.imageUrl"
            @error="imageBroken = true"
          >
            <template #placeholder>
              <div class="d-flex align-center justify-center fill-height bg-surface-variant">
                <v-progress-circular
                  color="primary"
                  indeterminate
                />
              </div>
            </template>
          </v-img>

          <div
            v-else
            class="d-flex flex-column align-center justify-center bg-surface-variant fill-height"
            style="min-height: 320px;"
          >
            <v-icon
              color="medium-emphasis"
              icon="mdi-rocket-launch-outline"
              size="72"
            />
            <span class="text-body-2 text-medium-emphasis mt-3">
              No image available
            </span>
          </div>
        </v-col>

        <v-col
          cols="12"
          md="7"
        >
          <div class="pa-6 pa-md-8">
            <div class="d-flex align-center flex-wrap ga-2 mb-3">
              <h1 class="text-h4 font-weight-bold">
                {{ store.selectedRocket.fullName }}
              </h1>
              <v-chip
                v-if="store.selectedRocket.isLocal"
                color="secondary"
                label
                size="small"
                variant="tonal"
              >
                Custom Rocket
              </v-chip>
            </div>

            <p
              class="text-body-1 text-medium-emphasis mb-6"
              style="line-height: 1.7;"
            >
              {{ formatDescription(store.selectedRocket.description) }}
            </p>

            <RocketDetailSpecs :rocket="store.selectedRocket" />
          </div>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useRocketStore } from '@/stores/rocketStore'
  import { formatDescription } from '@/utils/formatters'

  const route = useRoute()
  const router = useRouter()
  const store = useRocketStore()

  const imageBroken = ref(false)

  const rocketId = computed(() => {
    const params = route.params as Record<string, string | string[] | undefined>
    const raw = params.id
    return Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '')
  })

  watch(
    rocketId,
    id => {
      imageBroken.value = false
      if (id) {
        store.loadRocketDetail(id)
      }
    },
    { immediate: true },
  )

  function retryLoad () {
    if (rocketId.value) {
      store.loadRocketDetail(rocketId.value, true)
    }
  }
</script>
