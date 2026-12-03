<template>
  <section
    class="page"
    :class="{ 'page--mobile': isMobile }"
  >
    <router-link
      to="/"
      class="back"
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        aria-hidden="true"
      ><path
        :d="mdiArrowLeft"
        fill="currentColor"
      /></svg>
      Back to all rockets
    </router-link>

    <StatusPanel
      :status="status"
      :message="error"
      what="this rocket"
      :mobile="isMobile"
      @retry="load"
    />

    <article
      v-if="rocket"
      class="detail"
    >
      <RocketImage
        :src="rocket.imageUrl"
        :alt="rocket.name"
        :ratio="isMobile ? '4 / 3' : '5 / 4'"
        class="detail__img"
      />
      <div class="detail__main">
        <h1>{{ rocket.name }}</h1>
        <p
          class="detail__desc"
          :class="{ 'is-missing': !rocket.description }"
        >
          {{ rocket.description ?? 'No description has been published for this rocket yet.' }}
        </p>
        
        <section
          v-for="sec in sections"
          :key="sec.title"
          class="sec"
        >
          <h2>{{ sec.title }}</h2>

          <div
            v-if="isMobile"
            class="tiles"
          >
            <div
              v-for="f in sec.rows"
              :key="f.label"
              class="tile"
            >
              <span class="tile__label">{{ f.label }}</span>
              <strong :class="{ 'is-missing': !f.value }">{{ f.value ?? 'Not available' }}</strong>
            </div>
          </div>

          <dl
            v-else
            class="facts"
          >
            <div
              v-for="f in sec.rows"
              :key="f.label"
              class="facts__row"
            >
              <dt>{{ f.label }}</dt>
              <dd :class="{ 'is-missing': !f.value }">
                {{ f.value ?? 'Not available' }}
              </dd>
            </div>
          </dl>
        </section>

      </div>
    </article>
  </section>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useDisplay } from 'vuetify'
import { mdiArrowLeft } from '@mdi/js'
import { useRocketStore } from '@/stores/rockets'
import { formatCost, formatCountry, formatDate, formatNumber } from '@/utils/format'
import RocketImage from '@/components/RocketImage.vue'
import StatusPanel from '@/components/StatusPanel.vue'
import type { LoadStatus, RocketDetail } from '@/types/rocket'

const route = useRoute('/rockets/[id]')
const store = useRocketStore()
const { smAndDown: isMobile } = useDisplay()
const rocket = ref<RocketDetail>()
const status = ref<LoadStatus>('idle')
const error = ref('')

async function load () {
  status.value = 'loading'
  rocket.value = undefined
  try {
    rocket.value = await store.loadOne(String(route.params.id))
    status.value = 'success'
    document.title = `${rocket.value.name} · Rocket Index`
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Something went wrong.'
    status.value = 'error'
  }
}

onMounted(load)
watch(() => route.params.id, load)

type Row = { label: string, value?: string }
/** Each section is shown as a table on desktop and as tiles on mobile. Empty sections are skipped. */
const sections = computed<{ title: string, rows: Row[] }[]>(() => {
  const r = rocket.value
  if (!r) return []
  const sp = r.specs
  const l = r.launches
  const ld = r.landings
  const n = (v?: number) => formatNumber(v)
  return [
    { title: 'Overview', rows: [
      { label: 'Manufacturer', value: r.manufacturer },
      { label: 'Cost per launch', value: formatCost(r.costPerLaunch) },
      { label: 'Country', value: formatCountry(r.country) },
      { label: 'First flight', value: formatDate(r.firstFlight) },
    ] }
  ].filter(sec => sec.rows.length)
})
</script>

<style scoped>
.page { --gutter: 48px; max-width: 1240px; margin: 0 auto; padding: 48px var(--gutter) 80px; }
.back { display: inline-flex; gap: 6px; align-items: center; color: var(--ink); font-weight: 600; margin-bottom: 24px; }
.detail { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 56px; align-items: start; }
.detail h1 { font-size: clamp(2.4rem, 5vw, 4rem); line-height: 1; font-weight: 800; margin-bottom: 18px; }
.detail__desc { font-size: 1.1rem; line-height: 1.6; max-width: 60ch; margin-bottom: 28px; }
.facts { background: #fff; border-radius: 20px; padding: 6px 22px; }
.facts__row { display: flex; justify-content: space-between; gap: 16px; padding: 16px 0; border-bottom: 1px solid var(--line); }
.facts__row:last-child { border: 0; }
.facts dt { color: black; }
.facts dd { font-weight: 700; text-align: right; color: black; }
.facts dd.is-missing { font-weight: 400; color: black; }

/* Mobile model: edge-to-edge photo, single column, 2-up fact tiles */
.page--mobile { --gutter: 16px; padding-top: 16px; }
.page--mobile .detail { grid-template-columns: 1fr; gap: 20px; }
.page--mobile .detail__img { margin: 0 calc(-1 * var(--gutter)); }
.page--mobile .detail h1 { font-size: 2.2rem; margin-bottom: 10px; }
.page--mobile .detail__desc { font-size: 1rem; margin-bottom: 20px; }
.tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.tile { background: #fff; border-radius: 16px; padding: 14px; display: grid; gap: 4px; border-bottom: 3px solid var(--pad); }
.tile:last-child:nth-child(odd) { grid-column: 1 / -1; }
.tile__label { color: var(--mute); font-size: .85rem; }
.tile strong { font-family: var(--display); font-size: 1.25rem; }
.tile strong.is-missing { font-family: var(--body); font-size: 1rem; font-weight: 400; }
.sec { margin-bottom: 24px; }
.sec h2 { font-size: 1.25rem; font-weight: 800; margin-bottom: 10px; }
.programs { list-style: none; padding: 0; display: grid; gap: 8px; }
.programs li { background: #fff; border-radius: 14px; padding: 12px 16px; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.programs span { color: var(--mute); }
.links { display: flex; gap: 20px; font-weight: 600; }
.links a { color: var(--ink); text-decoration-color: var(--pad); text-decoration-thickness: 3px; text-underline-offset: 4px; }
</style>
