<script lang="ts" setup>
withDefaults(defineProps<{ message: string; title?: string }>(), {
  title: 'Something went wrong',
})

defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="error-state">
    <v-icon
      icon="mdi-alert-circle-outline"
      size="48"
      color="error"
    />
    <h2 class="text-h6">
      {{ title }}
    </h2>
    <p class="text-body-2 text-medium-emphasis">
      {{ message }}
    </p>
    <v-btn
      color="primary"
      prepend-icon="mdi-refresh"
      @click="$emit('retry')"
    >
      Retry
    </v-btn>
  </div>
</template>

<style scoped>
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 48px 16px;
  text-align: center;
}
</style>