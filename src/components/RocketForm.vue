<template>
  <v-dialog v-model="dialog" max-width="600">
    <template #activator="{ props }">
      <v-btn color="primary" v-bind="props"><v-icon start>mdi-plus</v-icon>Add Rocket</v-btn>
    </template>
    <v-card>
      <v-card-title>Add New Rocket</v-card-title>
      <v-card-text>
        <v-form @submit.prevent="submitRocket">
          <v-text-field v-model="form.full_name" label="Rocket name" :rules="[nameRule]" required />
          <v-textarea v-model="form.description" label="Description" rows="3" />
          <v-text-field v-model="form.image_url" label="Image URL" />
          <v-text-field v-model.number="form.launch_cost" label="Cost per launch (USD)" type="number" min="0" />
          <v-text-field v-model="form.country" label="Country code" placeholder="USA" />
          <v-text-field v-model="form.maiden_flight" label="First flight" type="date" />
          <div class="d-flex justify-end ga-2 mt-4">
            <v-btn variant="text" @click="dialog = false">Cancel</v-btn>
            <v-btn color="primary" type="submit">Save rocket</v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { Rocket } from '@/types/rocket'

const emit = defineEmits<{ add: [rocket: Rocket] }>()
const dialog = ref(false)
const nameRule = (value: string) => Boolean(value?.trim()) || 'Rocket name is required'
const form = ref({ full_name: '', description: '', image_url: '', launch_cost: null as number | null, country: '', maiden_flight: '' })

function submitRocket() {
  if (!form.value.full_name.trim()) return
  const newRocket: Rocket = {
    id: -Date.now(),
    full_name: form.value.full_name.trim(),
    description: form.value.description.trim() || null,
    image_url: form.value.image_url.trim() || null,
    launch_cost: form.value.launch_cost,
    maiden_flight: form.value.maiden_flight || null,
    manufacturer: { country_code: form.value.country.trim() || null },
  }
  emit('add', newRocket)
  form.value = { full_name: '', description: '', image_url: '', launch_cost: null, country: '', maiden_flight: '' }
  dialog.value = false
}
</script>
