<template>
  <v-list-item
    :prepend-icon="icon"
    :subtitle="label"
    :title="value ?? FALLBACK_TEXT.value"
  />
</template>

<script lang="ts" setup>
  import { FALLBACK_TEXT } from '@/constants/fallback'
  import type { RocketInfo } from '@/types/rocket'

  defineProps<RocketInfo>()
</script>
