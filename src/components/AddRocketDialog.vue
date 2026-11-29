<template>
  <v-dialog
    :model-value="modelValue"
    max-width="620"
    persistent
    @update:model-value="handleDialogToggle"
  >
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between px-6 pt-5 pb-3">
        <div class="d-flex align-center ga-2">
          <v-icon
            color="primary"
            icon="mdi-rocket-launch"
          />
          <span class="text-h6 font-weight-bold">Add New Rocket</span>
        </div>
        <v-btn
          aria-label="Close dialog"
          icon="mdi-close"
          size="small"
          variant="text"
          @click="closeDialog"
        />
      </v-card-title>

      <v-divider />

      <v-form
        ref="formRef"
        data-testid="add-rocket-form"
        @submit.prevent="handleSubmit"
      >
        <v-card-text class="px-6 py-4">
          <v-alert
            class="mb-4"
            density="compact"
            icon="mdi-information-outline"
            type="info"
            variant="tonal"
          >
            The Launch Library API is read-only, so added rockets are stored in your active app session.
          </v-alert>

          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="form.full_name"
                data-testid="input-name"
                label="Rocket Name *"
                placeholder="e.g. Starship Block 4"
                :rules="[requiredRule('Rocket name')]"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="form.description"
                data-testid="input-description"
                label="Description *"
                placeholder="Describe the rocket's mission profile and capabilities..."
                rows="3"
                :rules="[requiredRule('Description')]"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-text-field
                v-model="form.image_url"
                data-testid="input-image-url"
                hint="Leave blank to verify missing-image fallback"
                label="Image URL (optional)"
                persistent-hint
                placeholder="https://example.com/rocket.jpg"
                :rules="[imageUrlRule]"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.launch_cost"
                data-testid="input-launch-cost"
                label="Cost per Launch USD (optional)"
                min="0"
                placeholder="e.g. 67000000"
                prefix="$"
                :rules="[costRule]"
                type="number"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.country_code"
                data-testid="input-country"
                label="Country Code (optional)"
                maxlength="3"
                placeholder="e.g. USA or IDN"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.maiden_flight"
                data-testid="input-first-flight"
                label="First Flight (optional)"
                type="date"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.family"
                data-testid="input-family"
                label="Family (optional)"
                placeholder="e.g. Starship or Falcon"
                variant="outlined"
              />
            </v-col>

            <v-col
              class="d-flex flex-wrap ga-6 pt-1"
              cols="12"
            >
              <v-switch
                v-model="form.active"
                color="success"
                density="compact"
                hide-details
                label="Active vehicle"
              />
              <v-switch
                v-model="form.reusable"
                color="info"
                density="compact"
                hide-details
                label="Reusable"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-divider />

        <v-card-actions class="px-6 py-4 justify-end ga-2">
          <v-btn
            data-testid="cancel-add-rocket"
            variant="text"
            @click="closeDialog"
          >
            Cancel
          </v-btn>
          <v-btn
            color="primary"
            data-testid="submit-add-rocket"
            prepend-icon="mdi-check"
            type="submit"
            variant="flat"
          >
            Save Rocket
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import type { NewRocketInput } from '@/types/rocket'
import { getRocketImageUrl, normalizeText } from '@/utils/formatters'

interface FormInstance {
  validate: () => Promise<{ valid: boolean }>
  resetValidation: () => void
}

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: [payload: NewRocketInput]
}>()

const formRef = ref<FormInstance | null>(null)

const form = reactive({
  full_name: '',
  description: '',
  image_url: '',
  launch_cost: '',
  country_code: '',
  maiden_flight: '',
  family: '',
  active: true,
  reusable: false,
})

function resetForm () {
  form.full_name = ''
  form.description = ''
  form.image_url = ''
  form.launch_cost = ''
  form.country_code = ''
  form.maiden_flight = ''
  form.family = ''
  form.active = true
  form.reusable = false
  formRef.value?.resetValidation()
}

watch(
  () => props.modelValue,
  isOpen => {
    if (isOpen) {
      resetForm()
    }
  },
)

function requiredRule (fieldLabel: string) {
  return (value?: string | null) => Boolean(normalizeText(value)) || `${fieldLabel} is required`
}

function imageUrlRule (value?: string | null) {
  const trimmed = normalizeText(value)
  if (!trimmed) {
    return true
  }
  return Boolean(getRocketImageUrl(trimmed)) || 'Enter a valid http(s):// URL or /path'
}

function costRule (value?: string | null) {
  const trimmed = normalizeText(value)
  if (!trimmed) {
    return true
  }
  const num = Number(trimmed)
  return (Number.isFinite(num) && num >= 0) || 'Cost must be a non-negative number'
}

function handleDialogToggle (value: boolean) {
  emit('update:modelValue', value)
}

function closeDialog () {
  emit('update:modelValue', false)
}

async function handleSubmit () {
  const validation = await formRef.value?.validate()
  if (validation && !validation.valid) {
    return
  }

  emit('submit', {
    full_name: form.full_name,
    description: form.description,
    image_url: normalizeText(form.image_url),
    launch_cost: normalizeText(form.launch_cost),
    country_code: normalizeText(form.country_code),
    maiden_flight: normalizeText(form.maiden_flight),
    family: normalizeText(form.family),
    active: form.active,
    reusable: form.reusable,
  })
  closeDialog()
}
</script>
