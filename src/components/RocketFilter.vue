<script setup lang="ts">
import { useDisplay } from 'vuetify'

const model = defineModel<string>({ required: true })
const { xs } = useDisplay()
</script>

<template>
  <v-text-field
    v-model="model"
    label="Search rocket"
    prepend-inner-icon="mdi-magnify"
    variant="outlined"
    density="comfortable"
    :rounded="xs ? 'pill' : undefined"
    clearable
    hide-details
  />
</template>