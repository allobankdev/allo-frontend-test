<template>
  <v-list-item class="px-0">
    <template #prepend>
      <v-icon
        color="primary"
        :icon="icon"
      />
    </template>
    <v-list-item-subtitle>{{ label }}</v-list-item-subtitle>
    <v-list-item-title :class="{ 'font-italic text-medium-emphasis': !value }">
      {{ value ?? 'Not available' }}
    </v-list-item-title>
  </v-list-item>
</template>

<script lang="ts" setup>
  defineProps<{
    icon: string
    label: string
    value: string | null
  }>()
</script>