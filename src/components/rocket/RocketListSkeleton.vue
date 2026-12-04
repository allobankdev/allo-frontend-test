<template>
  <v-row
    role="status"
    aria-label="Loading rockets"
    aria-live="polite"
  >
    <v-col
      v-for="n in count"
      :key="n"
      cols="12"
      lg="4"
      md="6"
      xxl="3"
      sm="6"
    >
      <v-skeleton-loader type="image, article" />
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
  withDefaults(defineProps<{ count?: number }>(), { count: 8 })
</script>
