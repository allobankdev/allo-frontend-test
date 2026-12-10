<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { VForm } from 'vuetify/components'
import type { NewRocket } from '@/types/rocket'

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: [rocket: NewRocket]
}>()

const formRef = ref<InstanceType<typeof VForm> | null>(null)

const emptyForm = () => ({
  full_name: '',
  description: '',
  image_url: '',
  launch_cost: '',
  country_code: 'USA',
  maiden_flight: '',
})

const form = reactive(emptyForm())

const isOpen = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
})

const required = (value: unknown) => String(value ?? '').trim().length > 0 || 'This field is required.'
const validAmount = (value: string) => value === '' || (!Number.isNaN(Number(value)) && Number(value) >= 0) || 'Enter a valid amount.'

function resetForm() {
  Object.assign(form, emptyForm())
  formRef.value?.resetValidation()
}

function close() {
  isOpen.value = false
}

async function submit() {
  const result = await formRef.value?.validate()
  if (!result?.valid) {
    return
  }

  emit('submit', {
    full_name: form.full_name.trim(),
    description: form.description.trim(),
    image_url: form.image_url.trim() || null,
    launch_cost: form.launch_cost === '' ? null : Number(form.launch_cost),
    country_code: form.country_code.trim() || 'USA',
    maiden_flight: form.maiden_flight || null,
  })

  resetForm()
  close()
}
</script>

<template>
  <v-dialog
    v-model="isOpen"
    max-width="640"
    scrollable
    @after-leave="resetForm"
  >
    <v-card title="Add New Rocket">
      <v-card-text>
        <p class="text-body-2 text-medium-emphasis mb-4">
          This rocket is stored locally and will only appear in this session.
        </p>

        <v-form
          ref="formRef"
          @submit.prevent="submit"
        >
          <v-text-field
            v-model="form.full_name"
            label="Rocket name"
            placeholder="e.g. Falcon 9 Block 5"
            :rules="[required]"
            variant="outlined"
            required
          />

          <v-textarea
            v-model="form.description"
            label="Description"
            placeholder="Short description of the rocket"
            :rules="[required]"
            rows="3"
            variant="outlined"
            required
          />

          <v-text-field
            v-model="form.image_url"
            label="Image URL (optional)"
            placeholder="https://..."
            variant="outlined"
          />

          <v-row dense>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.launch_cost"
                label="Cost per launch (USD, optional)"
                :rules="[validAmount]"
                min="0"
                type="number"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.maiden_flight"
                label="First flight (optional)"
                type="date"
                variant="outlined"
              />
            </v-col>
          </v-row>

          <v-text-field
            v-model="form.country_code"
            label="Country code"
            variant="outlined"
          />
        </v-form>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn
          variant="text"
          @click="close"
        >
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          variant="flat"
          prepend-icon="mdi-plus"
          @click="submit"
        >
          Add Rocket
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
