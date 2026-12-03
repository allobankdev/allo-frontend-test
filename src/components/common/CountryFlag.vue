<template>
  <img
    v-if="country"
    :alt="`${country.name} flag`"
    :height="Math.round(width * 0.75)"
    :src="country.flagUrl"
    :width="width"
    class="country-flag"
  >
  <v-icon
    v-else
    :size="width"
    icon="mdi-flag-outline"
  />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { findCountry } from '@/constants/countries'

  const props = withDefaults(defineProps<{
    /** ISO 3166-1 alpha-3, e.g. "USA". */
    code: string | null
    width?: number
  }>(), {
    width: 20,
  })

  const country = computed(() => findCountry(props.code))
</script>

<style scoped>
.country-flag {
  border-radius: 2px;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.15);
  object-fit: cover;
  vertical-align: middle;
}
</style>
