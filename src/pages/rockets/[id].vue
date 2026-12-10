<script setup lang="ts">
import { computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import AsyncStateView from '@/components/common/AsyncStateView.vue'
import { useImageFallback } from '@/composables/useImageFallback'
import { useRocketStore } from '@/stores/rocketStore'

const route = useRoute()
const store = useRocketStore()
const { selectedRocket, detailStatus, detailError } = storeToRefs(store)

const rocket = selectedRocket
const rocketId = computed(() => String(route.params.id ?? ''))
const canRetry = computed(() => !rocketId.value.startsWith('custom-'))
const { displayImage, markImageFailed } = useImageFallback(() => rocket.value?.imageUrl ?? null)

const metrics = computed(() => {
  const current = rocket.value
  if (!current) return []

  return [
    {
      label: 'Cost per launch',
      value: current.formattedLaunchCost,
      muted: current.launchCost === null,
    },
    {
      label: 'Country',
      value: current.countryCode,
      muted: current.countryCode === 'Unknown',
    },
    {
      label: 'First flight',
      value: current.formattedMaidenFlight,
      muted: current.maidenFlight === null,
    },
    {
      label: 'Family',
      value: current.family,
      muted: current.family === 'Unknown',
    },
    {
      label: 'Manufacturer',
      value: current.manufacturerName,
      muted: current.manufacturerName === 'Unknown',
    },
    {
      label: 'Reusable',
      value: current.reusableLabel,
      muted: current.reusable === null,
    },
    {
      label: 'Status',
      value: current.statusLabel,
      muted: current.active === null,
    },
  ]
})

watch(rocketId, (id) => {
  if (id) store.resolveRocketById(id)
}, { immediate: true })
</script>

<template>
  <v-container
    class="py-8 py-md-10"
    style="max-width: 1280px"
  >
    <v-btn
      class="mb-4 px-0 text-none"
      prepend-icon="mdi-arrow-left"
      to="/"
      variant="text"
    >
      Back to Rockets
    </v-btn>

    <AsyncStateView
      :error="detailError"
      :status="detailStatus"
      @retry="store.resolveRocketById(rocketId)"
    >
      <template #loading>
        <v-skeleton-loader type="image" />
        <v-skeleton-loader
          class="mt-4"
          type="heading, article, article"
        />
      </template>

      <template #error="{ message }">
        <v-alert
          type="error"
          variant="tonal"
        >
          <div class="d-flex flex-wrap align-center justify-space-between ga-3">
            <span>{{ message }}</span>
            <v-btn
              v-if="canRetry"
              color="error"
              size="small"
              variant="flat"
              @click="store.resolveRocketById(rocketId)"
            >
              Retry
            </v-btn>
          </div>
        </v-alert>
      </template>

      <article v-if="rocket">
        <div class="detail-hero">
          <v-img
            :src="displayImage"
            :alt="`${rocket.fullName} launcher`"
            class="detail-hero__image"
            cover
            @error="markImageFailed"
          />
          <div
            class="detail-hero__overlay"
            aria-hidden="true"
          />
          <div class="detail-hero__content">
            <p class="text-caption text-uppercase tracking-wide mb-2">
              {{ rocket.manufacturerName }} <span aria-hidden="true">·</span> {{ rocket.family }}
            </p>
            <h1 class="text-h3 font-weight-bold mb-3">
              {{ rocket.fullName }}
            </h1>
            <v-chip
              class="detail-hero__chip"
              size="small"
              variant="outlined"
            >
              {{ rocket.isCustom ? 'Custom local entry' : 'SpaceX official API' }}
            </v-chip>
          </div>
        </div>

        <section
          class="detail-specs"
          aria-label="Specifications"
        >
          <div
            v-for="metric in metrics"
            :key="metric.label"
            class="detail-specs__item"
          >
            <p class="text-caption text-uppercase text-medium-emphasis tracking-wide mb-2">
              {{ metric.label }}
            </p>
            <p
              class="text-body-1 mb-0 tabular-nums"
              :class="{ 'text-medium-emphasis': metric.muted }"
            >
              {{ metric.value }}
            </p>
          </div>
        </section>

        <section
          class="mt-10"
          aria-labelledby="description-heading"
        >
          <h2
            id="description-heading"
            class="text-caption text-uppercase text-medium-emphasis tracking-wide mb-3"
          >
            Description
          </h2>
          <p class="detail-description text-body-1 mb-0">
            {{ rocket.description }}
          </p>
        </section>
      </article>
    </AsyncStateView>
  </v-container>
</template>

<style scoped>
.detail-hero {
  position: relative;
  overflow: hidden;
  border-radius: 2px;
  height: clamp(320px, 46vw, 520px);
  background: #f5f5f5;
}

.detail-hero__image {
  position: absolute;
  inset: 0;
  height: 100%;
}

.detail-hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(10, 10, 10, 0.15) 0%, rgba(10, 10, 10, 0.72) 100%);
}

.detail-hero__content {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: clamp(20px, 4vw, 40px);
  color: #ffffff;
}

.detail-hero__chip {
  border-color: rgba(255, 255, 255, 0.6);
  color: #ffffff;
}

.detail-specs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  margin-top: 40px;
  border-top: 1px solid #e5e5e5;
}

.detail-specs__item {
  padding: 20px 16px 20px 0;
  border-bottom: 1px solid #e5e5e5;
}

.detail-description {
  max-width: 75ch;
  line-height: 1.65;
  white-space: pre-line;
}

.tracking-wide {
  letter-spacing: 0.12em;
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}
</style>
