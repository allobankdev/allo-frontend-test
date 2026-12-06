<template>
  <div>
    <v-row v-if="rockets.length">
      <v-col
        v-for="rocket in rockets"
        :key="rocket.id"
        cols="12"
        sm="6"
        md="4"
        lg="3"
      >
        <RocketCard :rocket="rocket" />
      </v-col>
    </v-row>

    <AppEmpty v-else />
  </div>
</template>

<script setup lang="ts">
import type { Rocket } from '@/types/rocket';

import RocketCard from './RocketCard.vue';
import AppEmpty from '@/components/common/AppEmpty.vue';

defineProps<{
  rockets: Rocket[];
}>();
</script>
