<template>
  <!--
    The asterisk is generated content with empty alternative text, so it never
    joins the field's accessible name (an aria-hidden span would: Vuetify's
    floating label is hidden itself). The input's `required` attribute is what
    gets announced.
  -->
  <span>{{ text }}<span class="required-mark" /></span>
</template>

<script setup lang="ts">
  defineProps<{ text: string }>()
</script>

<style scoped>
.required-mark::after {
  /* Fallback for engines without the "/ alt" syntax. */
  content: ' *';
  content: ' *' / '';
  white-space: pre;
  color: rgb(var(--v-theme-error));
  font-weight: 700;
}
</style>
