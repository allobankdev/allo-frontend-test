<template>
  <div class="d-flex flex-column align-center justify-center py-16 text-center">
    <v-icon
      :icon="icon"
      color="grey"
      size="56"
    />
    <h2 class="text-h6 mt-4">
      {{ title }}
    </h2>
    <p
      v-if="message"
      class="text-body-2 text-medium-emphasis mt-1"
    >
      {{ message }}
    </p>
    <div class="mt-6">
      <slot name="actions" />
    </div>
  </div>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{
    title?: string
    message?: string
    icon?: string
  }>(), {
    title: 'Nothing here',
    message: undefined,
    icon: 'mdi-rocket-outline',
  })
</script>
