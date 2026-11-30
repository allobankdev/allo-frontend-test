<template>
  <v-container class="py-6">
    <v-btn
      :to="{ name: '/' }"
      prepend-icon="mdi-arrow-left"
      variant="text"
      class="mb-4"
    >
      Back to rockets
    </v-btn>

    <LoadingState
      v-if="status === 'idle' || status === 'loading'"
      message="Loading rocket..."
    />

    <ErrorState
      v-else-if="status === 'error' || !rocket"
      title="Failed to load rocket"
      :message="error"
      @retry="retry"
    />

    <v-card v-else>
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
            <div class="d-flex flex-wrap ga-1 mb-2">
              <v-chip
                v-if="rocket.isLocal"
                color="primary"
                size="small"
                label
              >
                Added by you
              </v-chip>
              <v-chip
                v-if="rocket.family"
                size="small"
                label
              >
                {{ rocket.family }}
              </v-chip>
              <RocketStatusChip :active="rocket.active" />
            </div>
            <h1 class="text-h4 font-weight-bold text-wrap">
              {{ rocket.name }}
            </h1>
          </v-card-item>

          <v-card-text>
            <p class="text-body-1 mb-4">
              {{ rocket.description ?? 'No description available.' }}
            </p>

            <v-list
              density="compact"
              bg-color="transparent"
            >
              <RocketDetailItem
                label="Cost per launch"
                icon="mdi-currency-usd"
                :value="formatCurrency(rocket.launchCost)"
              />
              <RocketDetailItem
                label="Country"
                icon="mdi-flag-outline"
                :value="formatText(rocket.countryCode)"
              />
              <RocketDetailItem
                label="First flight"
                icon="mdi-calendar-outline"
                :value="formatDate(rocket.firstFlight)"
              />
            </v-list>
          </v-card-text>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import RocketDetailItem from '@/components/RocketDetailItem.vue'
  import RocketImage from '@/components/RocketImage.vue'
  import RocketStatusChip from '@/components/RocketStatusChip.vue'
  import ErrorState from '@/components/states/ErrorState.vue'
  import LoadingState from '@/components/states/LoadingState.vue'
  import { useRocketDetail } from '@/composables/useRocketDetail'
  import { formatCurrency, formatDate, formatText } from '@/utils/format'

  const route = useRoute('/rockets/[id]')
  const rocketId = computed(() => route.params.id)

  const { rocket, status, error, retry } = useRocketDetail(rocketId)
</script>
