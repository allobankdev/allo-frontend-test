<script setup lang="ts">
import TitleContainer from './components/TitleContainer.vue';

const particlesOptions = {
  preset: "stars",
  background: {
    color: {
      value: "#000000",
    },
  },
  fullScreen: {
    enable: true,
    zIndex: -1,
  },
}
</script>

<template>
  <vue-particles id="tsparticles" :options="particlesOptions"/>
  <main class="page-container">
    <TitleContainer/>
    <RouterView v-slot="{ Component }">
      <KeepAlive include="Home">
        <component :is="Component" />
      </KeepAlive>
    </RouterView>
  </main>
</template>

<style scoped>
.page-container {
  /* font-family: "Verdana", sans-serif; */
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 32px;
}
</style>