<template>
  <v-row>
    <v-col v-for="rocket in rockets" :key="rocket.id" cols="12" lg="4" sm="6">
      <RocketCard :rocket="rocket" />
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
/**
 * RocketGrid lays out rocket cards: 1 column on phones, 2 on tablets, 3 on desktops.
 *
 * @example
 * <RocketGrid :rockets="visibleRockets" />
 */
import type { Rocket } from '@/types/rocket'

defineProps<{ rockets: Rocket[] }>()
</script>
