<template>
  <div class="d-flex flex-column align-center justify-center text-center py-12 ga-3">
    <v-icon
      color="secondary"
      icon="mdi-telescope"
      size="56"
    />
    <h2 class="text-h6">
      {{ title }}
    </h2>
    <p class="text-body-2 text-medium-emphasis state-text">
      {{ message }}
    </p>
    <slot />
  </div>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{ title?: string, message?: string }>(), {
    title: 'Nothing here yet',
    message: '',
  })
</script>

<style scoped>
.state-text {
  max-width: 420px;
}
</style>
