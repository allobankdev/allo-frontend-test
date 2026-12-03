<template>
  <v-row>
    <v-col
      v-for="rocket in rockets"
      :key="rocket.id"
      cols="12"
      lg="4"
      md="6"
      xxl="3"
      sm="6"
    >
      <RocketCard :rocket="rocket" />
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
  import RocketCard from './RocketCard.vue'
  import type { Rocket } from '@/types/rocket'

  defineProps<{ rockets: Rocket[] }>()
</script>
