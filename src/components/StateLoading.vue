<!--
  StateLoading.vue

  Skeleton placeholders shown while a request is in flight. Mirroring the card
  grid keeps the layout from jumping once the real data arrives.
-->

<template>
  <v-row>
    <v-col
      v-for="placeholder in count"
      :key="placeholder"
      cols="12"
      md="4"
      sm="6"
    >
      <v-skeleton-loader type="image, article" />
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{ count?: number }>(), { count: 6 })
</script>
