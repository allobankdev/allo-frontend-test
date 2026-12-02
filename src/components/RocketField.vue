<!--
  RocketField.vue

  Renders one labelled detail as a row in a spec list. Six of the thirteen
  rockets are missing a cost and two have no maiden flight date, so an absent
  value is the normal case rather than an error: it shows a placeholder
  instead of an empty row.
-->

<template>
  <div class="rocket-field d-flex align-baseline ga-4 py-3">
    <div class="text-body-2 text-medium-emphasis flex-shrink-0 rocket-field__label">
      {{ label }}
    </div>

    <div
      class="text-body-1 font-weight-medium text-end flex-grow-1"
      :class="{ 'text-disabled font-italic font-weight-regular': isEmpty }"
    >
      {{ isEmpty ? emptyText : value }}
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'

  const props = withDefaults(defineProps<{
    label: string
    /** `null` and `undefined` both render as the placeholder. */
    value?: string | null
    emptyText?: string
  }>(), {
    value: null,
    emptyText: 'Not available',
  })

  const isEmpty = computed(() => {
    const value = props.value
    return value === null || value === undefined || value.trim() === ''
  })
</script>

<style scoped>
/*
 * A hairline between rows rather than a box around each one: three boxed
 * cards competed with the image for attention, where a list reads as one
 * block of specifications.
 */
.rocket-field + .rocket-field {
  border-top: 2px solid #f5f5f5;
}

/* Keeps the values on a common edge instead of each starting after its label. */
.rocket-field__label {
  min-width: 128px;
}
</style>
