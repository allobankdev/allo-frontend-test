<template>
  <main class="catalog-page">
    <v-container class="catalog-container">
      <header class="topbar">
        <RouterLink
          class="brand"
          to="/"
        >
          <span class="brand-mark"><v-icon icon="mdi-rocket-launch" /></span>
          <span>ORBIT<span class="brand-light">/X</span></span>
        </RouterLink>
        <span class="topbar-caption">SPACE EXPLORATION, REDEFINED</span>
      </header>

      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">
            <span class="eyebrow-dot" /> THE SPACEX FLEET
          </p>
          <h1>Built to go<br><span>further.</span></h1>
          <p class="hero-description">
            Explore the vehicles taking humanity to the edge of the known universe.
          </p>
        </div>
        <div
          class="hero-orbit"
          aria-hidden="true"
        >
          <div class="orbit orbit-one" />
          <div class="orbit orbit-two" />
          <v-icon
            class="hero-rocket"
            icon="mdi-rocket-launch-outline"
          />
        </div>
        <div class="hero-index">
          <strong>01</strong>          <span> / {{ String(rockets.items.length).padStart(2, '0') }} VEHICLES</span>
        </div>
      </section>

      <section
        class="fleet-section"
        aria-labelledby="fleet-heading"
      >
        <div class="section-heading">
          <div>
            <p class="eyebrow section-eyebrow">
              DISCOVER THE COLLECTION
            </p>
            <h2 id="fleet-heading">
              The fleet<span class="heading-period">.</span>
            </h2>
          </div>
          <v-btn
            class="add-button"
            color="primary"
            prepend-icon="mdi-plus"
            rounded="lg"
            @click="showForm = !showForm"
          >
            Add rocket
          </v-btn>
        </div>

        <RocketForm
          v-if="showForm"
          class="rocket-form"
          @cancel="showForm = false"
          @save="addRocket"
        />

        <div class="filters">
          <v-text-field
            v-model="search"
            aria-label="Search rockets"
            class="search-field"
            clearable
            density="comfortable"
            hide-details
            placeholder="Search the fleet..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
          />
          <span class="result-count">{{ filteredRockets.length }} VEHICLES</span>
        </div>

        <div
          v-if="rockets.loading && !rockets.items.length"
          class="rocket-grid"
        >
          <v-skeleton-loader
            v-for="item in 6"
            :key="item"
            class="rocket-skeleton"
            type="image, article"
          />
        </div>

        <div
          v-else-if="rockets.error && !rockets.items.length"
          class="state-card"
        >
          <v-icon
            class="state-icon"
            icon="mdi-satellite-uplink"
          />
          <h3>We lost the signal.</h3>
          <p>{{ rockets.error }}</p>
          <v-btn
            color="primary"
            prepend-icon="mdi-refresh"
            rounded="lg"
            @click="loadRockets"
          >
            Try again
          </v-btn>
        </div>

        <template v-else>
          <v-alert
            v-if="rockets.error"
            class="inline-error"
            type="warning"
            variant="tonal"
          >
            {{ rockets.error }}
            <v-btn
              class="retry-inline"
              size="small"
              variant="text"
              @click="loadRockets"
            >
              Retry
            </v-btn>
          </v-alert>

          <div
            v-if="filteredRockets.length"
            class="rocket-grid"
          >
            <RocketCard
              v-for="rocket in filteredRockets"
              :key="rocket.id"
              :rocket="rocket"
            />
          </div>
          <div
            v-else
            class="state-card empty-state"
          >
            <v-icon
              class="state-icon"
              icon="mdi-magnify-close"
            />
            <h3>No rockets found.</h3>
            <p>Try a different search, or add a new vehicle to the fleet.</p>
          </div>
        </template>
      </section>

      <footer class="page-footer">
        <span>DATA: LAUNCH LIBRARY 2</span>
        <span>MADE FOR THE NEXT FRONTIER <v-icon
          icon="mdi-arrow-up-right"
          size="small"
        /></span>
      </footer>
    </v-container>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import RocketCard from '@/components/RocketCard.vue'
import RocketForm from '@/components/RocketForm.vue'
import { addRocket as saveRocket, fetchRockets, rockets } from '@/stores/rockets'
import type { NewRocket } from '@/stores/rockets'

const search = ref('')
const showForm = ref(false)

const filteredRockets = computed(() => {
  const query = search.value.trim().toLocaleLowerCase()
  if (!query) return rockets.items

  return rockets.items.filter(rocket =>
    [rocket.name, rocket.description, rocket.country]
      .some(value => value?.toLocaleLowerCase().includes(query)),
  )
})

function loadRockets () {
  return fetchRockets(true)
}

function addRocket (rocket: NewRocket) {
  saveRocket(rocket)
  showForm.value = false
}

onMounted(() => {
  void fetchRockets()
})
</script>

<style scoped lang="scss">
.catalog-page {
  min-height: 100vh;
  background: #f7f8fa;
  color: #141d2b;
}

.catalog-container {
  max-width: 1240px;
  padding: 0 42px;
}

.topbar {
  height: 84px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, .12);
  color: white;
  position: relative;
  z-index: 1;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: inherit;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: .13em;
  text-decoration: none;
}

.brand-mark {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, .4);
  border-radius: 50%;
}

.brand-light { color: #8cb8ff; }
.topbar-caption, .eyebrow, .result-count, .page-footer, .hero-index {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .16em;
}

.topbar-caption { color: #a7b2c2; }

.hero {
  min-height: 390px;
  position: relative;
  display: flex;
  align-items: center;
  overflow: hidden;
  margin: 0 -42px;
  padding: 48px 42px;
  background:
    radial-gradient(ellipse at 75% 48%, rgba(52, 104, 192, .38), transparent 34%),
    linear-gradient(115deg, #101b2c 4%, #192b45 60%, #17273e 100%);
  color: white;
}

.hero-copy { position: relative; z-index: 1; }
.eyebrow { color: #a9bedb; margin: 0 0 18px; }
.eyebrow-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-right: 8px;
  border-radius: 50%;
  background: #83b4ff;
  box-shadow: 0 0 12px #83b4ff;
}

h1 {
  margin: 0;
  font-size: clamp(48px, 7vw, 78px);
  line-height: .98;
  letter-spacing: -.055em;
}

h1 span { color: #8cb8ff; }
.hero-description { max-width: 360px; color: #bac6d6; line-height: 1.7; margin: 22px 0 0; }
.hero-index { position: absolute; right: 42px; bottom: 34px; color: #a7b2c2; }
.hero-index strong { color: white; font-size: 16px; }

.hero-orbit {
  position: absolute;
  width: 360px;
  height: 360px;
  right: 11%;
  top: 50%;
  transform: translateY(-50%);
  display: grid;
  place-items: center;
  color: #a9c8f7;
}

.orbit { position: absolute; border: 1px solid rgba(172, 201, 244, .2); border-radius: 50%; }
.orbit-one { width: 220px; height: 220px; }
.orbit-two { width: 330px; height: 330px; border-style: dashed; }
.hero-rocket { font-size: 82px; transform: rotate(38deg); filter: drop-shadow(0 0 24px rgba(117, 169, 246, .65)); }

.fleet-section { padding: 62px 0 76px; }
.section-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; }
.section-eyebrow { color: #75849a; margin-bottom: 8px; }
h2 { font-size: clamp(34px, 4vw, 46px); line-height: 1; letter-spacing: -.045em; margin: 0; }
.heading-period { color: #3978d6; }
.add-button { text-transform: none; font-weight: 700; letter-spacing: 0; }
.rocket-form { margin-top: 30px; }

.filters { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin: 32px 0 22px; }
.search-field { max-width: 400px; }
.result-count { white-space: nowrap; color: #7e8ba0; }
.rocket-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; }
.rocket-skeleton { overflow: hidden; border-radius: 14px; }

.state-card {
  display: flex;
  min-height: 280px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px;
  border: 1px solid #e6eaf0;
  border-radius: 18px;
  background: white;
  text-align: center;
}

.state-icon { color: #527db9; font-size: 34px; margin-bottom: 10px; }
.state-card h3 { margin: 0 0 8px; font-size: 20px; }
.state-card p { color: #6b7789; margin: 0 0 20px; }
.inline-error { margin-bottom: 18px; }
.retry-inline { margin-left: 8px; }
.page-footer { display: flex; justify-content: space-between; gap: 16px; padding: 22px 0; border-top: 1px solid #e1e6ed; color: #8692a2; font-size: 9px; }

@media (max-width: 900px) {
  .rocket-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .hero-orbit { right: 3%; opacity: .7; }
}

@media (max-width: 600px) {
  .catalog-container { padding: 0 20px; }
  .topbar { height: 68px; }
  .topbar-caption { font-size: 8px; }
  .hero { min-height: 360px; margin: 0 -20px; padding: 40px 20px; }
  .hero-orbit { width: 240px; height: 240px; right: -44px; opacity: .38; }
  .orbit-one { width: 160px; height: 160px; }
  .orbit-two { width: 230px; height: 230px; }
  .hero-index { right: 20px; }
  .fleet-section { padding-top: 44px; }
  .rocket-grid { grid-template-columns: 1fr; gap: 16px; }
  .filters { align-items: flex-start; flex-direction: column; gap: 10px; }
  .search-field { width: 100%; max-width: none; }
}
</style>
