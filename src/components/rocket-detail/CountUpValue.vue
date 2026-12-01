<template>
  <span class="count-up">
    <span
      class="count-up__visual"
      aria-hidden="true"
    >{{ display }}</span>
    <span class="visually-hidden">{{ final }}</span>
  </span>
</template>

<script setup lang="ts">
  /**
   * Number that counts up to its value. Screen readers only ever get the
   * final, formatted value; the animated digits are aria-hidden.
   */
  import { computed } from 'vue'
  import { useCountUp } from '@/composables/useCountUp'

  const props = withDefaults(defineProps<{
    value: number | null
    format?: (value: number) => string
    /** ms */
    delay?: number
    /** ms */
    duration?: number
  }>(), {
    format: (value: number) => String(Math.round(value)),
    delay: 0,
    duration: undefined,
  })

  const animated = useCountUp(() => props.value, { delay: props.delay, duration: props.duration })

  const final = computed(() => (props.value === null ? '' : props.format(props.value)))
  const display = computed(() => (animated.value === null ? final.value : props.format(animated.value)))
</script>

<style scoped>
.count-up {
  font-variant-numeric: tabular-nums;
}
</style>
