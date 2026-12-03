<template>
  <v-app>
    <v-app-bar color="surface" elevation="1">
      <v-container class="d-flex align-center py-0" max-width="1200">
        <v-icon icon="mdi-rocket-launch" color="primary" class="mr-3" />
        <v-toolbar-title class="font-weight-bold">
          Allo SpaceX Explorer
        </v-toolbar-title>
      </v-container>
    </v-app-bar>

    <v-main class="bg-grey-lighten-4">
      <router-view />
    </v-main>
  </v-app>
</template>
