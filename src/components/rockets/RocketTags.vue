<template>
  <div class="d-flex flex-wrap ga-2">
    <v-chip v-if="rocket.source === 'local'" color="primary" size="small" variant="flat">
      Added by you
    </v-chip>
    <v-chip v-if="rocket.family" size="small">{{ rocket.family }}</v-chip>
    <v-chip
      v-if="rocket.active !== null"
      :color="rocket.active ? 'success' : undefined"
      size="small"
    >
      {{ rocket.active ? 'Active' : 'Retired' }}
    </v-chip>
  </div>
</template>

<script lang="ts" setup>
/**
 * RocketTags shows small chips for a rocket: "Added by you", its family and its status.
 * A chip is left out when its value is unknown.
 *
 * @example
 * <RocketTags :rocket="rocket" />
 */
import type { Rocket } from '@/types/rocket'

defineProps<{ rocket: Rocket }>()
</script>
