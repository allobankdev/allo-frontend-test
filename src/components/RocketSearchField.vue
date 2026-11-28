<template>
  <v-text-field
    clearable
    density="comfortable"
    hide-details
    label="Search rockets by name"
    :model-value="modelValue"
    prepend-inner-icon="mdi-magnify"
    variant="outlined"
    @update:model-value="updateValue"
  />
</template>

<script lang="ts" setup>
  defineProps<{
    modelValue: string
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: string]
  }>()

  function updateValue (value: string | null) {
    emit('update:modelValue', value ?? '')
  }
</script>
