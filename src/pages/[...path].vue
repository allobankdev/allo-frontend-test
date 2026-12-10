<template>
  <v-container
    class="py-16 text-center"
    max-width="640"
  >
    <v-icon
      icon="mdi-map-marker-off-outline"
      color="primary"
      size="64"
    />
    <h1 class="text-h4 mt-4">
      Page not found
    </h1>
    <p class="text-body-1 text-medium-emphasis mt-2">
      The page you are looking for does not exist.
    </p>
    <v-btn
      class="mt-6"
      color="primary"
      to="/"
      prepend-icon="mdi-arrow-left"
    >
      Back to Rockets
    </v-btn>
  </v-container>
</template>
