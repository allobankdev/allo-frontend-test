<template>
  <v-list-item
    :prepend-icon="icon"
    :title="label"
  >
    <v-list-item-subtitle
      class="text-body-1"
      :class="{ 'font-italic': isMissing }"
    >
      {{ value }}
    </v-list-item-subtitle>
  </v-list-item>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import { FALLBACK_TEXT } from '@/utils/format'

  const props = defineProps<{
    label: string
    value: string
    icon: string
  }>()

  const isMissing = computed(() => props.value === FALLBACK_TEXT)
</script>
