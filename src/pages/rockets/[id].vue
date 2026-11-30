<template>
  <main class="detail-page">
    <v-container class="detail-container">
      <header class="detail-topbar">
        <RouterLink
          class="back-link"
          to="/"
        >
          <v-icon icon="mdi-arrow-left" /> Back to fleet
        </RouterLink>
        <RouterLink
          class="detail-brand"
          to="/"
        >
          ORBIT<span>/X</span>
        </RouterLink>
      </header>

      <div
        v-if="loading && !rocket"
        class="detail-state"
      >
        <v-progress-circular
          color="primary"
          indeterminate
          size="42"
        />
        <p>Loading vehicle data...</p>
      </div>

      <div
        v-else-if="error && !rocket"
        class="detail-state error-state"
      >
        <v-icon icon="mdi-satellite-uplink" />
        <h1>Rocket unavailable</h1>
        <p>{{ error }}</p>
        <v-btn
          color="primary"
          prepend-icon="mdi-refresh"
          rounded="lg"
          @click="loadRocket"
        >
          Try again
        </v-btn>
      </div>

      <template v-else-if="rocket">
        <v-alert
          v-if="error"
          class="detail-alert"
          type="warning"
          variant="tonal"
        >
          Showing saved fleet information. {{ error }}
          <v-btn
            size="small"
            variant="text"
            @click="loadRocket"
          >
            Retry
          </v-btn>
        </v-alert>

        <section class="detail-hero">
          <div class="detail-copy">
            <p class="eyebrow">
              <span class="eyebrow-dot" /> SPACEX VEHICLE / {{ rocket.country || 'COUNTRY N/A' }}
            </p>
            <h1>{{ rocket.name }}</h1>
            <p class="description">
              {{ rocket.description || 'Description not available for this vehicle.' }}
            </p>
          </div>
          <div class="detail-image">
            <v-img
              v-if="rocket.imageUrl"
              alt=""
              cover
              :src="rocket.imageUrl"
            >
              <template #error>
                <div class="image-fallback">
                  <v-icon icon="mdi-rocket-launch-outline" />
                </div>
              </template>
            </v-img>
            <div
              v-else
              class="image-fallback"
            >
              <v-icon icon="mdi-rocket-launch-outline" />
            </div>
          </div>
        </section>

        <section
          class="specifications"
          aria-labelledby="specifications-heading"
        >
          <div class="spec-heading">
            <p class="eyebrow">
              MISSION PROFILE
            </p>
            <h2 id="specifications-heading">
              Specifications<span>.</span>
            </h2>
          </div>
          <div class="spec-grid">
            <div class="spec-item">
              <v-icon icon="mdi-cash-multiple" />
              <span class="spec-label">COST PER LAUNCH</span>
              <strong>{{ launchCost }}</strong>
            </div>
            <div class="spec-item">
              <v-icon icon="mdi-earth" />
              <span class="spec-label">COUNTRY</span>
              <strong>{{ rocket.country || 'Not available' }}</strong>
            </div>
            <div class="spec-item">
              <v-icon icon="mdi-calendar-month-outline" />
              <span class="spec-label">FIRST FLIGHT</span>
              <strong>{{ rocket.firstFlight || 'Not available' }}</strong>
            </div>
          </div>
        </section>
      </template>
    </v-container>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchRocket, fetchRockets, rockets } from '@/stores/rockets'
import type { Rocket } from '@/stores/rockets'

const route = useRoute()
const rocket = ref<Rocket | null>(null)
const loading = ref(false)
const error = ref('')
const rocketId = computed(() => String('id' in route.params ? route.params.id : ''))

const launchCost = computed(() => {
  const cost = rocket.value?.launchCost
  if (cost === null || cost === undefined || cost === '') return 'Not available'

  const amount = Number(cost)
  return Number.isFinite(amount) ? `$${amount.toLocaleString('en-US')}` : String(cost)
})

async function loadRocket () {
  loading.value = true
  error.value = ''

  const cachedRocket = rockets.items.find(item => item.id === rocketId.value)
  if (cachedRocket) rocket.value = cachedRocket

  if (rocketId.value.startsWith('local-')) {
    loading.value = false
    if (!cachedRocket) error.value = 'This locally added rocket is no longer available. Return to the fleet and try again.'
    return
  }

  try {
    rocket.value = await fetchRocket(rocketId.value)
  } catch (caughtError) {
    error.value = caughtError instanceof Error ? caughtError.message : 'An unexpected error occurred while loading this rocket.'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  if (!rockets.loaded && !rockets.items.length) await fetchRockets()
  await loadRocket()
})
</script>

<style scoped lang="scss">
.detail-page { min-height: 100vh; background: #f7f8fa; color: #172235; }
.detail-container { max-width: 1160px; padding: 0 42px 72px; }
.detail-topbar { height: 78px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e1e6ed; }
.back-link, .detail-brand { display: inline-flex; align-items: center; gap: 8px; color: #34445a; font-size: 13px; font-weight: 600; text-decoration: none; }
.detail-brand { color: #172235; font-weight: 800; letter-spacing: .12em; }
.detail-brand span { color: #3978d6; }
.detail-state { display: flex; min-height: 65vh; flex-direction: column; align-items: center; justify-content: center; gap: 14px; text-align: center; }
.detail-state > .v-icon { color: #527db9; font-size: 40px; }
.detail-state h1 { margin: 0; font-size: 28px; }
.detail-state p { margin: 0 0 8px; color: #6b7789; }
.detail-alert { margin-top: 22px; }

.detail-hero {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 42px;
  align-items: center;
  padding: 62px 0;
}

.eyebrow { margin: 0 0 18px; color: #73839a; font-size: 10px; font-weight: 700; letter-spacing: .15em; }
.eyebrow-dot { display: inline-block; width: 7px; height: 7px; margin-right: 8px; border-radius: 50%; background: #3978d6; }
.detail-copy h1 { margin: 0; font-size: clamp(38px, 5vw, 62px); line-height: 1.05; letter-spacing: -.05em; }
.description { max-width: 520px; margin: 22px 0 0; color: #69778b; line-height: 1.8; }
.detail-image { height: 340px; overflow: hidden; border-radius: 18px; background: linear-gradient(145deg, #eaf0f8, #dce5f1); }
.detail-image :deep(.v-img) { height: 100%; }
.image-fallback { display: grid; width: 100%; height: 100%; place-items: center; color: #7190b7; }
.image-fallback .v-icon { font-size: 72px; }
.specifications { padding: 34px; border: 1px solid #e5e9ef; border-radius: 18px; background: white; }
.spec-heading h2 { margin: 0 0 30px; font-size: 29px; letter-spacing: -.04em; }
.spec-heading h2 span { color: #3978d6; }
.spec-heading .eyebrow { margin-bottom: 8px; }
.spec-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.spec-item { display: flex; min-height: 112px; flex-direction: column; align-items: flex-start; justify-content: center; gap: 8px; padding: 16px; border-radius: 12px; background: #f7f8fa; }
.spec-item > .v-icon { color: #3978d6; font-size: 20px; }
.spec-label { color: #8591a2; font-size: 9px; font-weight: 700; letter-spacing: .12em; }
.spec-item strong { color: #202c3e; font-size: 17px; }

@media (max-width: 720px) {
  .detail-container { padding-right: 20px; padding-left: 20px; }
  .detail-hero { grid-template-columns: 1fr; gap: 26px; padding: 42px 0; }
  .detail-image { height: 280px; }
  .spec-grid { grid-template-columns: 1fr; }
  .specifications { padding: 24px 18px; }
}
</style>
