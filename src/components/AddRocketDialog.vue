<script setup lang="ts">
import { ref } from 'vue'
import type { NewRocketPayload } from '@/types/rocket'

const emit = defineEmits<{
  (e: 'add', payload: NewRocketPayload): void
}>()

const dialog = ref(false)
const formValid = ref(false)

const createEmptyForm = (): NewRocketPayload => ({
  full_name: '',
  description: '',
  image_url: '',
  launch_cost: '',
  country_code: 'USA',
  maiden_flight: '',
})

const form = ref<NewRocketPayload>(createEmptyForm())

function requiredRule(value: string): boolean | string {
  return value.trim().length > 0 || 'This field is required'
}

function handleSubmit(): void {
  if (!formValid.value) return
  emit('add', { ...form.value })
  form.value = createEmptyForm()
  dialog.value = false
}
</script>

<template>
  <v-dialog v-model="dialog" max-width="540">
    <template #activator="{ props: activatorProps }">
      <v-btn color="primary" prepend-icon="mdi-plus" v-bind="activatorProps">Add Rocket</v-btn>
    </template>

    <v-card title="Add New Rocket">
      <v-form v-model="formValid" @submit.prevent="handleSubmit">
        <v-card-text class="d-flex flex-column ga-3">
          <v-text-field
            v-model="form.full_name"
            label="Rocket Name *"
            placeholder="e.g. Starship Block 3"
            :rules="[requiredRule]"
            variant="outlined"
            density="comfortable"
          />

          <v-textarea
            v-model="form.description"
            label="Description"
            placeholder="Brief overview of the rocket..."
            rows="3"
            variant="outlined"
            density="comfortable"
          />

          <v-text-field
            v-model="form.image_url"
            label="Image URL (optional)"
            placeholder="https://googledrive.com/rocket.jpg"
            variant="outlined"
            density="comfortable"
          />

          <v-row>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.launch_cost"
                label="Cost per Launch (USD)"
                placeholder="e.g. 67000000"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.country_code"
                label="Country Code"
                placeholder="e.g. USA"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
          </v-row>

          <v-text-field
            v-model="form.maiden_flight"
            label="First Flight Date"
            type="date"
            variant="outlined"
            density="comfortable"
          />
        </v-card-text>

        <v-card-actions class="px-6 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancel</v-btn>
          <v-btn color="primary" variant="flat" type="submit" :disabled="!formValid">Save Rocket</v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>