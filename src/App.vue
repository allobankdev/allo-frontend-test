<template>
  <v-app>
    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<style>
  :root {
    color-scheme: light;
    --allo-ink: #171717;
    --allo-muted: #666666;
    --allo-muted-light: #898989;
    --allo-border: #e8e8e8;
    --allo-border-strong: #c9c9c9;
    --allo-surface: #ffffff;
    --allo-surface-soft: #fff9e8;
    --allo-yellow: #ffbd22;
    --allo-yellow-hover: #f0a900;
    --allo-yellow-highlight: #ffe49a;
    --allo-amber: #9c5a00;
  }

  body {
    margin: 0;
    background: var(--allo-surface);
    color: var(--allo-ink);
    font-family: Roboto, Arial, sans-serif;
  }
</style>
