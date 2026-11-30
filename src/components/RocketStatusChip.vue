<template>
  <v-chip
    v-if="active !== null"
    :color="active ? 'success' : 'grey'"
    size="x-small"
    label
  >
    {{ active ? 'Active' : 'Inactive' }}
  </v-chip>
</template>

<script lang="ts" setup>
  defineProps<{
    active: boolean | null
  }>()
</script>
