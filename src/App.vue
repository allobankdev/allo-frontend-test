<template>
  <v-app>
    <v-main>
      <router-view />
    </v-main>

    <!-- On every page: appears after scrolling down, returns to the top. -->
    <ScrollToTopButton />
  </v-app>
</template>

<script lang="ts" setup>
  import ScrollToTopButton from '@/components/common/ScrollToTopButton.vue'
</script>
