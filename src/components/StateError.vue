<!--
  StateError.vue

  The failure state. Always offers a retry, because the upstream host sits
  behind Cloudflare and its 5xx responses usually clear on a second attempt.
-->

<template>
  <v-sheet
    class="d-flex flex-column align-center justify-center text-center pa-8"
    color="transparent"
  >
    <v-icon
      class="mb-4"
      color="error"
      icon="mdi-alert-circle-outline"
      size="56"
    />

    <h2 class="text-h6 mb-2">
      {{ title }}
    </h2>

    <p
      class="text-body-2 text-medium-emphasis mb-6"
      style="max-width: 420px;"
    >
      {{ message }}
    </p>

    <v-btn
      class="text-on-accent"
      color="accent"
      prepend-icon="mdi-refresh"
      variant="flat"
      @click="emit('retry')"
    >
      Try again
    </v-btn>
  </v-sheet>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{
    title?: string
    message?: string | null
  }>(), {
    title: 'Could not load rockets',
    message: 'Something went wrong. Please try again.',
  })

  const emit = defineEmits<{ retry: [] }>()
</script>
