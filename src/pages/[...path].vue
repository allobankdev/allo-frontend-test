<template>
  <v-empty-state
    headline="Page not found"
    icon="mdi-map-marker-question-outline"
    text="The page you are looking for does not exist."
  >
    <template #actions>
      <v-btn
        color="primary"
        to="/"
        variant="flat"
      >
        Back to rockets
      </v-btn>
    </template>
  </v-empty-state>
</template>
