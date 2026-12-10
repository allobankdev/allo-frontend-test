<script setup lang="ts">
import type { Rocket } from '@/types/rocket'
import { reactive } from 'vue'

const form = reactive({
    name: '',
    description: '',
    imageUrl: '',
    country: '',
    launchCost: '',
    maidenFlight: ''
})

const emit = defineEmits<{
    submit: [rocket: Rocket]
}>()

function resetForm() {
    Object.assign(form, {
        name: '',
        description: '',
        imageUrl: '',
        country: '',
        launchCost: '',
        maidenFlight: ''
    })
}

function handleSubmit() {
    if (!form.name.trim()) return

    const cost = String(form.launchCost).trim()

    if (cost && (!Number.isFinite(Number(cost)) || Number(cost) < 0)) {
        return
    }

    const newRocket: Rocket = {
        id: Date.now(),
        full_name: form.name.trim(),
        description: form.description.trim() || null,
        image_url: form.imageUrl.trim() || null,
        manufacturer: form.country.trim()
            ? {
                id: 0,
                name: 'Unknown',
                country_code: form.country.trim().toUpperCase()
            }
            : null,
        launch_cost: cost || null,
        maiden_flight: form.maidenFlight || null
    }

    emit('submit', newRocket)
    resetForm()
}
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <v-text-field
      v-model="form.name"
      label="Rocket Name"
      variant="outlined"
      required
    />

    <v-textarea
      v-model="form.description"
      label="Description"
      variant="outlined"
      rows="3"
    />

    <v-text-field
      v-model="form.imageUrl"
      label="Image URL"
      variant="outlined"
      type="url"
    />

    <v-text-field
      v-model="form.country"
      label="Country Code"
      placeholder="e.g. USA, IDN, GBR"
      variant="outlined"
    />

    <v-text-field
      v-model="form.launchCost"
      label="Cost per Launch"
      variant="outlined"
      type="number"
      min="0"
      step="any"
    />

    <v-text-field
      v-model="form.maidenFlight"
      label="First Flight"
      variant="outlined"
      type="date"
    />

    <v-btn
      type="submit"
      color="primary"
      prepend-icon="mdi-plus"
      block
      :disabled="!form.name.trim()"
    >
      Add Rocket
    </v-btn>
  </form>
</template>