<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { CreateRocketPayload } from '@/types/rocket'

const open = defineModel<boolean>({ required: true })
const emit = defineEmits<{ submit: [payload: CreateRocketPayload] }>()

const formRef = ref()
const initial = () => ({
  name: '', description: '', imageUrl: '', cost: '', maidenFlight: '', countryCode: '',
})
const form = reactive(initial())

const required = (v: string) => !!v?.trim() || 'Required'
const urlRule = (v: string) => !v || /^https?:\/\/.+/i.test(v) || 'Must start with http(s)://'
const costRule = (v: string) => !v || Number(v) >= 0 || 'Must be a positive number'

async function onSubmit() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  emit('submit', {
    full_name: form.name.trim(),
    description: form.description.trim(),
    image_url: form.imageUrl.trim() || undefined,
    launch_cost: form.cost ? Number(form.cost) : null,
    maiden_flight: form.maidenFlight || null,
    manufacturer: form.countryCode.trim()
      ? { name: null, country_code: form.countryCode.trim().toUpperCase() }
      : null,
  })
  Object.assign(form, initial())
  formRef.value.resetValidation()
  open.value = false
}
</script>

<template>
  <v-dialog
    v-model="open"
    max-width="520"
  >
    <v-card title="Add rocket">
      <v-card-text>
        <v-form
          ref="formRef"
          @submit.prevent="onSubmit"
        >
          <v-text-field
            v-model="form.name"
            label="Name *"
            :rules="[required]"
          />
          <v-textarea
            v-model="form.description"
            label="Description *"
            rows="3"
            :rules="[required]"
          />
          <v-text-field
            v-model="form.imageUrl"
            label="Image URL"
            :rules="[urlRule]"
          />
          <v-text-field
            v-model="form.cost"
            label="Cost per launch (USD)"
            type="number"
            :rules="[costRule]"
          />
          <v-text-field
            v-model="form.maidenFlight"
            label="First flight"
            type="date"
          />
          <v-text-field
            v-model="form.countryCode"
            label="Country code (e.g. USA)"
          />
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="open = false">
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          variant="flat"
          @click="onSubmit"
        >
          Add
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>