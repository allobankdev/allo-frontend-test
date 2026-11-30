<template>
  <section
    class="rocket-specs"
    aria-labelledby="rocket-specs-title"
  >
    <h2
      id="rocket-specs-title"
      class="section-title"
    >
      Specifications
    </h2>
    <dl class="rocket-specs__list">
      <div
        v-for="row in rows"
        :key="row.key"
        class="rocket-specs__row"
        :class="{ 'rocket-specs__row--missing': row.value === null }"
      >
        <dt class="rocket-specs__label">
          {{ row.label }}
        </dt>
        <dd class="rocket-specs__value">
          <template v-if="row.value !== null">
            <span class="rocket-specs__number">{{ row.value }}</span>
            <span
              v-if="row.unit"
              class="rocket-specs__unit"
            >{{ row.unit }}</span>
          </template>
          <span
            v-else
            class="rocket-specs__missing"
          >{{ FALLBACK_COPY.value }}</span>
        </dd>
      </div>
    </dl>
  </section>
</template>

<script setup lang="ts">
  /**
   * Engineering specs as a ruled list. Missing values stay visible as
   * "Not available" so every rocket reads the same, never blank or "NaN".
   */
  import { computed } from 'vue'
  import type { Rocket } from '@/features/rockets/model'
  import { FALLBACK_COPY } from '@/lib/format'

  const props = defineProps<{
    rocket: Rocket
  }>()

  interface SpecRow {
    key: string
    label: string
    value: string | null
    unit?: string
  }

  const num = (value: number | null, fractionDigits = 1): string | null =>
    typeof value === 'number' && Number.isFinite(value)
      ? new Intl.NumberFormat('en-US', { maximumFractionDigits: fractionDigits }).format(value)
      : null

  const rows = computed<SpecRow[]>(() => {
    const r = props.rocket
    return [
      { key: 'length', label: 'Length', value: num(r.lengthM), unit: 'm' },
      { key: 'diameter', label: 'Diameter', value: num(r.diameterM, 2), unit: 'm' },
      { key: 'leo', label: 'Payload to LEO', value: num(r.leoCapacityKg, 0), unit: 'kg' },
      { key: 'thrust', label: 'Liftoff thrust', value: num(r.thrustKn, 0), unit: 'kN' },
      { key: 'total', label: 'Total launches', value: num(r.totalLaunches, 0) },
      { key: 'successful', label: 'Successful launches', value: num(r.successfulLaunches, 0) },
    ]
  })
</script>

<style scoped>
.rocket-specs {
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

.rocket-specs__list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  column-gap: var(--app-space-6);
  margin: 0;
  border-top: var(--app-hairline);
}

.rocket-specs__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--app-space-4);
  padding: var(--app-space-3) 0;
  border-bottom: var(--app-hairline);
  transition: background-color var(--app-duration-fast) var(--app-ease-standard);
}

.rocket-specs__label {
  font-size: 0.9375rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rocket-specs__value {
  display: inline-flex;
  align-items: baseline;
  gap: 0.35em;
  margin: 0;
  text-align: right;
}

.rocket-specs__number {
  font-family: var(--app-font-mono);
  font-size: 1rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.rocket-specs__unit {
  font-family: var(--app-font-mono);
  font-size: 0.8125rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.rocket-specs__missing {
  font-size: 0.875rem;
  font-style: italic;
  color: rgb(var(--v-theme-on-surface-variant));
  opacity: 0.85;
}
</style>
