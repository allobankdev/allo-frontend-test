<template>
  <section
    class="rocket-facts"
    aria-labelledby="rocket-facts-title"
  >
    <h2
      id="rocket-facts-title"
      class="section-title"
    >
      Key facts
    </h2>
    <dl class="rocket-facts__grid">
      <RocketStat
        label="Cost per launch"
        :icon="mdiCurrencyUsd"
        :index="0"
        :muted="rocket.costUsd === null"
        :title="rocket.costUsd === null ? undefined : formatUsd(rocket.costUsd)"
        :hint="rocket.costUsd === null ? 'No public figure' : formatUsd(rocket.costUsd)"
      >
        <CountUpValue
          v-if="rocket.costUsd !== null"
          :value="rocket.costUsd"
          :format="formatUsdCompact"
          :delay="stagger(0)"
        />
        <template v-else>
          {{ FALLBACK_COPY.cost }}
        </template>
      </RocketStat>

      <RocketStat
        label="Country"
        :icon="mdiMapMarkerOutline"
        :index="1"
        :muted="!rocket.countryCode"
        :hint="rocket.countryCode ? rocket.countryCode.toUpperCase() : null"
      >
        <CountryBadge
          v-for="code in flags"
          :key="code"
          :code="code"
        />
        <span>{{ country }}</span>
      </RocketStat>

      <RocketStat
        label="First flight"
        :icon="mdiCalendarBlankOutline"
        icon-motion="swing"
        :index="2"
        :muted="!hasFirstFlight"
        :value="firstFlight"
        :hint="firstFlightRelative"
      >
        <time
          v-if="hasFirstFlight"
          :datetime="rocket.firstFlight!"
        >{{ firstFlight }}</time>
        <template v-else>
          {{ firstFlight }}
        </template>
      </RocketStat>

      <RocketStat
        label="Launch record"
        :icon="mdiRocketLaunchOutline"
        :index="3"
        :muted="!rocket.totalLaunches"
      >
        <LaunchRecord
          :successful="rocket.successfulLaunches"
          :total="rocket.totalLaunches"
          :delay="stagger(3)"
        />
      </RocketStat>
    </dl>
  </section>
</template>

<script setup lang="ts">
  /**
   * The four README facts that deserve a big number: cost, country,
   * first flight, launch record. Every tile has a designed empty state.
   */
  import {
    mdiCalendarBlankOutline,
    mdiCurrencyUsd,
    mdiMapMarkerOutline,
    mdiRocketLaunchOutline,
  } from '@mdi/js'
  import { computed } from 'vue'
  import type { Rocket } from '@/features/rockets/model'
  import {
    countryName,
    FALLBACK_COPY,
    formatDate,
    formatUsd,
    formatUsdCompact,
    parseIsoDate,
  } from '@/lib/format'
  import CountryBadge from './CountryBadge.vue'
  import CountUpValue from './CountUpValue.vue'
  import { formatRelativeDate, toAlpha2Codes } from './detail-format'
  import LaunchRecord from './LaunchRecord.vue'
  import RocketStat from './RocketStat.vue'

  const props = defineProps<{
    rocket: Rocket
  }>()

  /** Count ups start roughly when their tile has faded in. */
  const stagger = (index: number) => 80 + index * 60

  const flags = computed(() => toAlpha2Codes(props.rocket.countryCode))
  const country = computed(() => countryName(props.rocket.countryCode))
  const hasFirstFlight = computed(() => parseIsoDate(props.rocket.firstFlight) !== null)
  const firstFlight = computed(() => formatDate(props.rocket.firstFlight))
  const firstFlightRelative = computed(() => formatRelativeDate(props.rocket.firstFlight))
</script>

<style scoped>
.rocket-facts {
  display: grid;
  gap: var(--app-space-4);
}

.section-title {
  font-family: var(--app-font-mono);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rocket-facts__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: var(--app-space-3);
  margin: 0;
}
</style>
