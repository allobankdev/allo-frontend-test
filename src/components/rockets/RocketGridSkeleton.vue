<template>
  <div aria-busy="true">
    <span class="d-sr-only" role="status">Loading rockets</span>
    <v-row aria-hidden="true">
      <v-col v-for="index in count" :key="index" cols="12" lg="4" sm="6">
        <v-skeleton-loader type="image, heading, paragraph, chip" />
      </v-col>
    </v-row>
  </div>
</template>

<script lang="ts" setup>
/**
 * RocketGridSkeleton is the loading state of the rocket list. It uses the same grid as `RocketGrid`,
 * so the page does not jump when the data arrives. Screen readers hear one "Loading rockets"
 * message instead of one per card.
 *
 * @example
 * <RocketGridSkeleton v-if="isLoading" />
 */
withDefaults(defineProps<{ count?: number }>(), { count: 6 })
</script>
