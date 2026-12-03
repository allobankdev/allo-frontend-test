<!-- Catch-all for unknown URLs. -->
<template>
  <v-container class="py-16 text-center">
    <v-icon
      icon="mdi-map-marker-question-outline"
      size="64"
      class="text-medium-emphasis"
    />
    <h1 class="text-h4 mt-4">
      Page not found
    </h1>
    <p class="text-medium-emphasis mt-2 mb-6">
      There is nothing at this address.
    </p>
    <v-btn
      color="primary"
      :to="{ name: '/' }"
    >
      Go to the rocket list
    </v-btn>
  </v-container>
</template>
