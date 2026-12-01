<template>
  <div
    v-if="hasRecord"
    class="launch-record"
  >
    <span class="launch-record__count">
      <CountUpValue
        :value="successfulCount"
        :format="formatInt"
        :delay="delay"
      />
      <span class="launch-record__total">
        <span aria-hidden="true">/</span>
        <span class="visually-hidden">of</span>
        {{ formatInt(total ?? 0) }}
      </span>
    </span>
    <div
      class="launch-record__bar"
      role="meter"
      aria-label="Launch success rate"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="ratePercent ?? undefined"
      :aria-valuetext="rateText"
    >
      <span
        class="launch-record__fill"
        :class="{ 'launch-record__fill--in': grown }"
        :style="{ '--rate': rate ?? 0, 'transitionDelay': `${delay}ms` }"
      />
    </div>
    <span class="launch-record__rate">
      {{ rateText }}
    </span>
  </div>
  <span
    v-else
    class="launch-record__empty"
  >{{ emptyText }}</span>
</template>

<script setup lang="ts">
  /**
   * Successful / total launches with an animated success rate bar.
   * Null counts render "Not available"; zero launches render "No launches yet".
   */
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
  import { FALLBACK_COPY, formatNumber } from '@/lib/format'
  import CountUpValue from './CountUpValue.vue'

  const props = withDefaults(defineProps<{
    successful: number | null
    total: number | null
    /** Start delay for count up and bar growth, ms. */
    delay?: number
  }>(), {
    delay: 0,
  })

  const percentFormat = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 })
  const formatInt = (value: number) => formatNumber(Math.round(value), undefined, { maximumFractionDigits: 0 })

  const hasRecord = computed(() => typeof props.total === 'number' && props.total > 0)
  const successfulCount = computed(() => (hasRecord.value ? (props.successful ?? 0) : null))
  const rate = computed(() => (hasRecord.value ? Math.min(Math.max((props.successful ?? 0) / props.total!, 0), 1) : null))
  const ratePercent = computed(() => (rate.value === null ? null : Math.round(rate.value * 1000) / 10))
  // One decimal, rounded down, so 649 of 650 reads 99.8% and never a flattering 100%.
  const rateText = computed(() => {
    if (rate.value === null) return ''
    return `${percentFormat.format(Math.floor(rate.value * 1000) / 1000)} success rate`
  })
  const emptyText = computed(() => (props.total === 0 ? 'No launches yet' : FALLBACK_COPY.value))

  // Grow the bar after first paint so the width transition runs.
  const grown = ref(false)
  let frame: number | null = null
  onMounted(() => {
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        grown.value = true
      })
    })
  })
  onBeforeUnmount(() => {
    if (frame !== null) cancelAnimationFrame(frame)
  })
</script>

<style scoped>
.launch-record {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-2);
  width: 100%;
}

.launch-record__count {
  display: inline-flex;
  align-items: baseline;
  gap: var(--app-space-1);
}

.launch-record__total {
  font-size: 0.6em;
  font-weight: 500;
  color: rgb(var(--v-theme-on-surface-variant));
}

.launch-record__bar {
  position: relative;
  height: 6px;
  overflow: hidden;
  border-radius: var(--app-radius-pill);
  background: color-mix(in srgb, rgb(var(--v-theme-on-surface)) 8%, transparent);
}

.launch-record__fill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: rgb(var(--v-theme-accent));
  transform-origin: left center;
  transform: scaleX(0);
  transition: transform 900ms var(--app-ease-out);
}

.launch-record__fill--in {
  transform: scaleX(var(--rate));
}

.launch-record__rate {
  font-family: var(--app-font-mono);
  font-size: 0.8125rem;
  font-weight: 400;
  letter-spacing: 0;
  color: rgb(var(--v-theme-on-surface-variant));
}

.launch-record__empty {
  font-family: var(--app-font-body);
  font-size: 1.125rem;
  font-weight: 500;
  letter-spacing: 0;
  color: rgb(var(--v-theme-on-surface-variant));
}
</style>
