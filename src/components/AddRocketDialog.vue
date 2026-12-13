<template>
  <v-dialog v-model="dialog" max-width="540">
    <template #activator="{ props }">
      <v-btn color="primary" prepend-icon="mdi-plus" v-bind="props">
        Add New Rocket
      </v-btn>
    </template>

    <v-card>
      <v-card-title class="pt-4 px-6">Add New Rocket</v-card-title>
      <v-card-subtitle class="px-6">
        Added locally to the current session list
      </v-card-subtitle>

      <v-form ref="formRef" @submit.prevent="handleSubmit">
        <v-card-text class="px-6">
          <v-text-field
            v-model="form.full_name"
            label="Rocket Name *"
            placeholder="e.g. Falcon Heavy Block 5"
            :rules="[v => Boolean(v?.trim()) || 'Rocket name is required']"
            variant="outlined"
            density="comfortable"
            class="mb-2"
          />

          <v-textarea
            v-model="form.description"
            label="Description"
            placeholder="Brief description of the rocket..."
            rows="3"
            variant="outlined"
            density="comfortable"
            class="mb-2"
          />

          <v-text-field
            v-model="form.image_url"
            label="Image URL (optional)"
            placeholder="https://example.com/rocket.jpg"
            variant="outlined"
            density="comfortable"
            class="mb-2"
          />

          <v-row dense>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="form.launch_cost"
                label="Cost per Launch"
                placeholder="67000000"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="form.country_code"
                label="Country Code"
                placeholder="USA"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="form.maiden_flight"
                label="First Flight"
                type="date"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="px-6 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn color="primary" type="submit" variant="flat">Save Rocket</v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
import { reactive, ref } from 'vue'
import type { NewRocketInput } from '@/types/rocket'

const emit = defineEmits<{
  (e: 'add', payload: NewRocketInput): void
}>()

const dialog = ref(false)
const formRef = ref()

const form = reactive<NewRocketInput>({
  full_name: '',
  description: '',
  image_url: '',
  launch_cost: '',
  country_code: 'USA',
  maiden_flight: '',
})

function resetForm() {
  form.full_name = ''
  form.description = ''
  form.image_url = ''
  form.launch_cost = ''
  form.country_code = 'USA'
  form.maiden_flight = ''
}

function closeDialog() {
  dialog.value = false
  resetForm()
}

async function handleSubmit() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  emit('add', { ...form })
  closeDialog()
}
</script>