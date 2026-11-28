<template>
  <section>
    <header class="mb-6">
      <h1 class="text-h4 font-weight-bold">
        Rockets
      </h1>
      <p class="text-medium-emphasis">
        {{ rockets.length }} rockets
      </p>
    </header>
    <v-row>
      <v-col
        v-for="rocket in rockets"
        :key="rocket.id"
        cols="12"
        lg="4"
        sm="6"
      >
        <RocketCard :rocket="rocket" />
      </v-col>
    </v-row>
  </section>
</template>

<script lang="ts" setup>
  import { rockets } from '@/data/rockets'
</script>
