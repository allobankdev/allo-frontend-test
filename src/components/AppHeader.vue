<template>
  <v-app-bar
    color="surface"
    elevation="1"
  >
    <v-container class="d-flex align-center py-0">
      <router-link
        class="app-header__brand d-flex align-center text-h6"
        to="/"
      >
        <v-icon
          class="mr-2"
          icon="mdi-rocket-launch"
        />
        SpaceX Rockets
      </router-link>
    </v-container>
  </v-app-bar>
</template>

<style scoped>
.app-header__brand {
  color: inherit;
  text-decoration: none;
}
</style>
