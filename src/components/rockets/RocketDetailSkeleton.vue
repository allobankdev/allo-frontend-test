<template>
  <div aria-busy="true">
    <span class="d-sr-only" role="status">Loading rocket</span>
    <v-row aria-hidden="true">
      <v-col cols="12" md="6">
        <v-skeleton-loader height="360" type="image" />
      </v-col>
      <v-col cols="12" md="6">
        <v-skeleton-loader type="chip, heading, paragraph, list-item-two-line@3" />
      </v-col>
    </v-row>
  </div>
</template>

<script lang="ts" setup>
/**
 * RocketDetailSkeleton is the loading state of the detail screen, in the same layout as `RocketDetails`.
 *
 * @example
 * <RocketDetailSkeleton v-if="status === 'loading'" />
 */
</script>
