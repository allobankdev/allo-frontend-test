<template>
  <v-dialog
    max-width="600"
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="xl">
      <v-card-title class="d-flex align-center justify-space-between pa-5 pb-3">
        <div class="d-flex align-center ga-2">
          <v-icon
            color="primary"
            icon="mdi-rocket-launch-outline"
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
        @submit.prevent="handleSubmit"
      >
        <v-card-text class="pa-5">
          <v-alert
            class="mb-5"
            color="info"
            density="compact"
            icon="mdi-information-outline"
            variant="tonal"
          >
            The Launch Library API is read-only, so added rockets are saved locally for the current session.
          </v-alert>

          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="form.name"
                autofocus
                density="comfortable"
                label="Rocket Name *"
                placeholder="e.g. Starship Block 4"
                :rules="[validateRequiredName]"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="form.description"
                auto-grow
                density="comfortable"
                hint="Optional — leave blank to preview missing description handling"
                label="Description"
                persistent-hint
                placeholder="Briefly describe the rocket..."
                rows="3"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-text-field
                v-model="form.imageUrl"
                density="comfortable"
                label="Image URL (optional)"
                placeholder="https://example.com/rocket.jpg"
                prepend-inner-icon="mdi-image-outline"
                :rules="[validateOptionalUrl]"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.launchCost"
                density="comfortable"
                label="Cost per Launch (USD)"
                min="0"
                placeholder="e.g. 67000000"
                prefix="$"
                :rules="[validateOptionalCost]"
                type="number"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.country"
                density="comfortable"
                label="Country (optional)"
                placeholder="e.g. USA"
                prepend-inner-icon="mdi-earth"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.firstFlight"
                density="comfortable"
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
                density="comfortable"
                label="Family (optional)"
                placeholder="e.g. Falcon, Starship"
                prepend-inner-icon="mdi-shape-outline"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-switch
                v-model="form.active"
                color="primary"
                hide-details
                inset
                label="Active rocket"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4 px-5">
          <v-spacer />

          <v-btn
            variant="text"
            @click="closeDialog"
          >
            Cancel
          </v-btn>

          <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            type="submit"
            variant="flat"
          >
            Add Rocket
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
  import { reactive, ref, watch } from 'vue'
  import type { CreateRocketInput } from '@/types/rocket'
  import { isValidHttpUrl, parseLaunchCost } from '@/utils/formatters'

  interface Props {
    modelValue: boolean
  }

  interface FormHandle {
    validate: () => Promise<{ valid: boolean }>
    resetValidation: () => void
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    submit: [payload: CreateRocketInput]
  }>()

  const formRef = ref<FormHandle | null>(null)

  const form = reactive({
    name: '',
    description: '',
    imageUrl: '',
    launchCost: '',
    country: '',
    firstFlight: '',
    family: '',
    active: true,
  })

  function resetForm () {
    form.name = ''
    form.description = ''
    form.imageUrl = ''
    form.launchCost = ''
    form.country = ''
    form.firstFlight = ''
    form.family = ''
    form.active = true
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

  function validateRequiredName (value: string): true | string {
    const trimmed = value?.trim() ?? ''
    if (!trimmed) {
      return 'Rocket name is required.'
    }
    if (trimmed.length < 2) {
      return 'Rocket name must be at least 2 characters.'
    }
    return true
  }

  function validateOptionalUrl (value: string): true | string {
    if (!value || !value.trim()) {
      return true
    }
    return isValidHttpUrl(value) ? true : 'Enter a valid http:// or https:// URL.'
  }

  function validateOptionalCost (value: string): true | string {
    if (value === '' || value === null || value === undefined) {
      return true
    }
    const parsed = Number(value)
    if (!Number.isFinite(parsed) || parsed < 0) {
      return 'Cost per launch must be a non-negative number.'
    }
    return true
  }

  function closeDialog () {
    emit('update:modelValue', false)
  }

  async function handleSubmit () {
    const result = await formRef.value?.validate()
    if (!result?.valid) {
      return
    }

    emit('submit', {
      name: form.name.trim(),
      description: form.description,
      imageUrl: form.imageUrl,
      launchCost: parseLaunchCost(form.launchCost),
      country: form.country,
      firstFlight: form.firstFlight,
      family: form.family,
      active: form.active,
    })

    closeDialog()
  }
</script>
