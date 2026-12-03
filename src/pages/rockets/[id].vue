<template>
  <v-container class="py-6 py-md-8">
    <div class="mb-6">
      <v-btn
        color="primary"
        prepend-icon="mdi-arrow-left"
        to="/"
        variant="text"
      >
        Back to Rockets
      </v-btn>
    </div>

    <LoadingState
      v-if="isLoading"
      variant="detail"
    />

    <ErrorState
      v-else-if="rocketStore.detailStatus === 'error'"
      :message="rocketStore.detailError ?? 'Unable to load rocket details.'"
      :show-retry="rocketStore.detailErrorStatus !== 404"
      :title="errorTitle"
      @retry="handleRetry"
    >
      <template #actions>
        <v-btn
          prepend-icon="mdi-arrow-left"
          to="/"
          variant="tonal"
        >
          Back to Rockets
        </v-btn>
      </template>
    </ErrorState>

    <v-card
      v-else-if="rocket"
      border
      class="overflow-hidden"
      rounded="xl"
      variant="flat"
    >
      <v-row no-gutters>
        <v-col
          cols="12"
          md="5"
        >
          <RocketImage
            :alt="rocket.name"
            class="h-100"
            height="100%"
            :src="rocket.imageUrl"
            style="min-height: 320px;"
          />
        </v-col>

        <v-col
          cols="12"
          md="7"
        >
          <div class="pa-6 pa-md-8">
            <div class="d-flex flex-wrap align-center ga-2 mb-3">
              <v-chip
                v-if="rocket.isCustom"
                color="secondary"
                label
                size="small"
                variant="tonal"
              >
                Custom Rocket
              </v-chip>

              <v-chip
                v-if="rocket.family"
                color="primary"
                label
                size="small"
                variant="tonal"
              >
                {{ rocket.family }}
              </v-chip>

              <v-chip
                v-if="rocket.active !== null"
                :color="rocket.active ? 'success' : 'default'"
                label
                size="small"
                variant="tonal"
              >
                {{ rocket.active ? 'Active' : 'Retired' }}
              </v-chip>

              <v-chip
                v-if="rocket.reusable === true"
                color="info"
                label
                size="small"
                variant="tonal"
              >
                Reusable
              </v-chip>
            </div>

            <h1 class="text-h4 font-weight-bold text-high-emphasis mb-4">
              {{ rocket.name }}
            </h1>

            <p
              class="text-body-1 mb-6"
              :class="rocket.description ? 'text-medium-emphasis' : 'text-disabled font-italic'"
              style="line-height: 1.7;"
            >
              {{ displayDescription }}
            </p>

            <v-divider class="mb-6" />

            <RocketDetailSpecs :rocket="rocket" />

            <div
              v-if="rocket.infoUrl || rocket.wikiUrl"
              class="d-flex flex-wrap ga-3 mt-6 pt-2"
            >
              <v-btn
                v-if="rocket.infoUrl"
                append-icon="mdi-open-in-new"
                color="primary"
                :href="rocket.infoUrl"
                rel="noopener noreferrer"
                size="small"
                target="_blank"
                variant="tonal"
              >
                Official Page
              </v-btn>

              <v-btn
                v-if="rocket.wikiUrl"
                append-icon="mdi-open-in-new"
                :href="rocket.wikiUrl"
                rel="noopener noreferrer"
                size="small"
                target="_blank"
                variant="outlined"
              >
                Wikipedia
              </v-btn>
            </div>
          </div>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { useRocketStore } from '@/stores/rockets'
  import { formatDescription } from '@/utils/formatters'

  const route = useRoute('/rockets/[id]')
  const rocketStore = useRocketStore()

  const rocketId = computed(() => String(route.params.id ?? ''))
  const rocket = computed(() => rocketStore.activeRocket)

  const isLoading = computed(() => {
    return rocketStore.detailStatus === 'loading' || rocketStore.detailStatus === 'idle'
  })

  const errorTitle = computed(() => {
    return rocketStore.detailErrorStatus === 404
      ? 'Rocket Not Found'
      : 'Failed to Load Rocket Details'
  })

  const displayDescription = computed(() => {
    return formatDescription(rocket.value?.description)
  })

  function loadRocket (force = false) {
    if (!rocketId.value) {
      return
    }
    rocketStore.fetchRocketById(rocketId.value, { force })
  }

  function handleRetry () {
    loadRocket(true)
  }

  onMounted(() => {
    loadRocket()
  })

  watch(rocketId, (nextId, prevId) => {
    if (nextId && nextId !== prevId) {
      loadRocket()
    }
  })

  watch(
    rocket,
    current => {
      document.title = current
        ? `${current.name} — SpaceX Rockets`
        : 'Rocket Details — SpaceX Rockets'
    },
    { immediate: true },
  )

  onBeforeUnmount(() => {
    rocketStore.abortDetailRequest()
  })
</script>
