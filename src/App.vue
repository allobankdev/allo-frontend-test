<template>
  <v-app>
    <v-app-bar
      flat
      border
    >
      <v-app-bar-title
        class="cursor-pointer"
        @click="$router.push('/')"
      >
        <v-icon
          icon="mdi-rocket-launch"
          class="mr-2"
        />SpaceX Rockets
      </v-app-bar-title>
    </v-app-bar>
    <v-main>
      <v-container><router-view /></v-container>
    </v-main>
  </v-app>
</template>