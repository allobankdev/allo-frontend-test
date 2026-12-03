<!-- RocketFact: one labelled value on the detail page, with a fallback when the value is missing. -->
<template>
  <v-list-item
    :prepend-icon="icon"
    :title="label"
  >
    <v-list-item-subtitle
      :class="{ 'font-italic': value === null }"
      class="text-body-1 opacity-100"
      :data-testid="testId"
    >
      {{ value ?? fallback }}
    </v-list-item-subtitle>
  </v-list-item>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{
    label: string
    value: string | null
    icon: string
    fallback?: string
    testId?: string
  }>(), {
    fallback: 'Not available',
    testId: undefined,
  })
</script>
