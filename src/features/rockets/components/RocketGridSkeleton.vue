<template>
  <v-row
    aria-label="Loading rockets"
    role="status"
  >
    <v-col
      v-for="n in count"
      :key="n"
      cols="12"
      md="4"
      sm="6"
      xl="3"
    >
      <v-skeleton-loader type="image, article" />
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{ count?: number }>(), { count: 8 })
</script>
