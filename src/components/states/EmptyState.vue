<template>
  <v-sheet class="text-center py-12 px-4" color="transparent">
    <v-icon class="mb-4" color="medium-emphasis" :icon="icon" size="56" />
    <h2 class="text-h6 mb-2">{{ title }}</h2>
    <p v-if="message" class="text-body-2 text-medium-emphasis mb-6 mx-auto message">
      {{ message }}
    </p>
    <slot />
  </v-sheet>
</template>

<script lang="ts" setup>
/**
 * EmptyState shows a centered icon, title and message when there is nothing to list.
 * Put action buttons in the default slot.
 *
 * @example
 * <EmptyState title="No rockets match your filters" message="Try another search.">
 *   <v-btn @click="resetFilters">Clear filters</v-btn>
 * </EmptyState>
 */
withDefaults(
  defineProps<{
    title: string
    message?: string
    icon?: string
  }>(),
  { message: undefined, icon: 'mdi-rocket-outline' },
)
</script>

<style scoped>
.message {
  max-width: 420px;
}
</style>
