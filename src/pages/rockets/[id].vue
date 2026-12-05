<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useRocketStore } from '@/stores/rocket'
import { fetchRocket } from '@/services/rocketApi'
import { ApiError } from '@/services/http'
import { formatCost, formatDate, NOT_AVAILABLE } from '@/utils/format'
import type { LoadStatus, Rocket } from '@/types/rocket'

type DetailStatus = LoadStatus | 'notFound'

const route = useRoute('/rockets/[id]')
const store = useRocketStore()

const id = computed(() => {
  const raw = route.params.id
  return Array.isArray(raw) ? (raw[0] ?? '') : raw
})
const rocket = ref<Rocket | null>(null)
const status = ref<DetailStatus>('loading')
const error = ref('')

const facts = computed(() => {
  const r = rocket.value
  if (!r) return []
  return [
    { label: 'Cost per launch', value: formatCost(r.launchCost) },
    { label: 'Country', value: r.country ?? NOT_AVAILABLE },
    { label: 'First flight', value: formatDate(r.firstFlight) },
  ]
})

async function load() {
  const current = id.value
  error.value = ''

  const cached = store.findRocket(current)
  if (cached) {
    rocket.value = cached
    status.value = 'success'
    return
  }

  // roket buatan user cuma ada di memori, tidak ada di API
  if (current.startsWith('local-')) {
    status.value = 'notFound'
    return
  }

  status.value = 'loading'
  try {
    const result = await fetchRocket(current)
    if (current !== id.value) return
    rocket.value = result
    status.value = 'success'
  } catch (err) {
    if (current !== id.value) return
    if (err instanceof ApiError && err.status === 404) {
      status.value = 'notFound'
      return
    }
    error.value = err instanceof Error ? err.message : 'Something went wrong'
    status.value = 'error'
  }
}

watch(id, load, { immediate: true })
</script>

<template>
  <v-container>
    <v-btn
      to="/"
      prepend-icon="mdi-arrow-left"
      variant="text"
      class="mb-4"
    >
      All rockets
    </v-btn>

    <v-row v-if="status === 'loading'">
      <v-col
        cols="12"
        md="6"
      >
        <v-skeleton-loader type="image" />
      </v-col>
      <v-col
        cols="12"
        md="6"
      >
        <v-skeleton-loader type="heading, paragraph, list-item-two-line@3" />
      </v-col>
    </v-row>

    <ErrorState
      v-else-if="status === 'error'"
      title="Could not load this rocket"
      :message="error"
      @retry="load"
    />

    <div
      v-else-if="status === 'notFound'"
      class="not-found"
    >
      <v-icon
        icon="mdi-help-circle-outline"
        size="48"
      />
      <h2 class="text-h6">
        Rocket not found
      </h2>
      <p class="text-body-2 text-medium-emphasis">
        It may have been removed or never existed.
      </p>
      <v-btn
        to="/"
        color="primary"
      >
        Back to list
      </v-btn>
    </div>

    <v-row v-else-if="rocket">
      <v-col
        cols="12"
        md="6"
      >
        <div class="rounded-lg overflow-hidden">
          <RocketImage
            :src="rocket.imageUrl"
            :alt="rocket.name"
            :height="320"
          />
        </div>
      </v-col>
      <v-col
        cols="12"
        md="6"
      >
        <h1 class="text-h5 text-sm-h4 mb-3">
          {{ rocket.name }}
        </h1>
        <p
          v-if="rocket.description"
          class="mb-6"
        >
          {{ rocket.description }}
        </p>
        <p
          v-else
          class="text-medium-emphasis mb-6"
        >
          No description available.
        </p>

        <dl class="facts">
          <div
            v-for="fact in facts"
            :key="fact.label"
            class="facts__row"
          >
            <dt class="text-medium-emphasis">
              {{ fact.label }}
            </dt>
            <dd>{{ fact.value }}</dd>
          </div>
        </dl>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 48px 16px;
  text-align: center;
}

.facts__row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.12);
}

.facts__row dd {
  margin: 0;
  font-weight: 500;
  text-align: right;
}
</style>