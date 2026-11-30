<template>
  <v-app>
    <v-app-bar
      border="b"
      color="surface"
      elevation="0"
    >
      <v-container
        class="d-flex align-center justify-space-between py-0"
        max-width="1200"
      >
        <router-link
          class="d-flex align-center ga-3 text-decoration-none text-high-emphasis"
          to="/"
        >
          <v-avatar
            color="primary"
            rounded="lg"
            size="36"
          >
            <v-icon
              icon="mdi-rocket-launch"
              size="20"
            />
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold leading-tight">
              SpaceX Rocket Explorer
            </div>
            <div class="text-caption text-medium-emphasis d-none d-sm-block">
              Allo Bank Frontend Assessment
            </div>
          </div>
        </router-link>

        <v-chip
          class="d-none d-sm-inline-flex"
          color="primary"
          label
          prepend-icon="mdi-api"
          size="small"
          variant="tonal"
        >
          Launch Library 2.2.0
        </v-chip>
      </v-container>
    </v-app-bar>

    <v-main>
      <v-container
        class="py-6 py-md-8"
        max-width="1200"
      >
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
  //
</script>
