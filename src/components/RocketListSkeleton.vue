<template>
  <v-row>
    <v-col
      v-for="item in count"
      :key="item"
      cols="12"
      lg="4"
      sm="6"
    >
      <v-skeleton-loader
        class="rounded-lg"
        type="image, heading, paragraph"
      />
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{
    count?: number
  }>(), {
    count: 6,
  })
</script>
