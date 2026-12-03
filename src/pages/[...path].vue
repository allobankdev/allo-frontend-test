<template>
  <v-container class="py-16 text-center">
    <v-icon
      class="mb-4"
      color="primary"
      icon="mdi-rocket-launch-outline"
      size="64"
    />
    <h1 class="text-h4 font-weight-bold mb-2">
      Page not found
    </h1>
    <p class="text-body-1 text-medium-emphasis mb-6">
      The page you are looking for does not exist.
    </p>
    <v-btn
      color="primary"
      prepend-icon="mdi-arrow-left"
      to="/"
      variant="flat"
    >
      Back to Rockets
    </v-btn>
  </v-container>
</template>
