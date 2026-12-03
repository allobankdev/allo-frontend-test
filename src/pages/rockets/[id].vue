<!--
  Rocket detail screen (/rockets/:id).
  Uses the rocket already in the store when coming from the list; on a direct
  link or refresh it calls the single-rocket endpoint instead.
-->
<template>
  <v-container class="py-6">
    <v-btn
      variant="text"
      prepend-icon="mdi-arrow-left"
      class="mb-4"
      data-testid="back-button"
      @click="goBack"
    >
      All rockets
    </v-btn>

    <AsyncContent
      :status="status"
      :error="error"
      :retryable="!notFound"
      loading-text="Loading rocket…"
      :error-title="notFound ? 'Rocket not found' : 'Could not load this rocket'"
      @retry="run"
    >
      <template #error-actions>
        <v-btn
          v-if="notFound"
          class="mt-3"
          variant="tonal"
          :to="{ name: '/' }"
        >
          Back to the list
        </v-btn>
      </template>

      <v-card
        v-if="rocket"
        data-testid="rocket-detail"
      >
        <v-row no-gutters>
          <v-col
            cols="12"
            md="6"
          >
            <RocketImage
              :src="rocket.imageUrl"
              :alt="rocket.name"
              :aspect-ratio="4 / 3"
            />
          </v-col>
          <v-col
            cols="12"
            md="6"
          >
            <v-card-item>
              <v-card-title
                class="text-h4 text-wrap"
                tag="h1"
              >
                {{ rocket.name }}
              </v-card-title>
              <v-chip
                v-if="rocket.source === 'local'"
                class="mt-2"
                size="small"
                color="secondary"
                label
              >
                Added by you
              </v-chip>
            </v-card-item>

            <v-card-text>
              <p
                v-if="rocket.description"
                class="text-body-1"
                data-testid="detail-description"
              >
                {{ rocket.description }}
              </p>
              <p
                v-else
                class="text-medium-emphasis font-italic"
                data-testid="detail-description"
              >
                No description available.
              </p>
            </v-card-text>

            <v-list
              density="comfortable"
              bg-color="transparent"
            >
              <RocketFact
                label="Cost per launch"
                icon="mdi-cash"
                :value="formatCost(rocket.costPerLaunch)"
                test-id="detail-cost"
              />
              <RocketFact
                label="Country"
                icon="mdi-flag-outline"
                :value="formatCountry(rocket.country)"
                test-id="detail-country"
              />
              <RocketFact
                label="First flight"
                icon="mdi-calendar-star"
                :value="formatDate(rocket.firstFlight)"
                fallback="Not flown yet / unknown"
                test-id="detail-first-flight"
              />
            </v-list>
          </v-col>
        </v-row>
      </v-card>
    </AsyncContent>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, onBeforeUnmount, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useRocketsStore } from '@/stores/rockets'
  import { useAsyncData } from '@/composables/useAsyncData'
  import { formatCost, formatCountry, formatDate } from '@/utils/format'

  const APP_TITLE = 'SpaceX Rockets'

  const route = useRoute('/rockets/[id]')
  const router = useRouter()
  const store = useRocketsStore()

  const id = computed(() => route.params.id)

  const { data: rocket, status, error, notFound, run } = useAsyncData(
    signal => store.getRocket(id.value, { signal }),
  )

  // Load now, and again if the id changes while this page stays mounted.
  watch(id, () => run(), { immediate: true })

  watch(rocket, value => {
    document.title = value ? `${value.name} · ${APP_TITLE}` : APP_TITLE
  })

  onBeforeUnmount(() => {
    document.title = APP_TITLE
  })

  /** Go back in history to keep the list's filters; fall back to the list on a direct visit. */
  function goBack () {
    if (window.history.state?.back) router.back()
    else router.push({ name: '/' })
  }
</script>
