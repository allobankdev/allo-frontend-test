<template>
  <v-dialog
    :max-width="640"
    :model-value="modelValue"
    @update:model-value="handleDialogToggle"
  >
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-5 pb-3">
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
        @submit.prevent="handleSubmit"
      >
        <v-card-text class="pa-5">
          <p class="text-body-2 text-medium-emphasis mb-4">
            Added rockets are stored in the running application state (the Launch Library API is read-only).
          </p>

          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="form.fullName"
                label="Rocket Name *"
                placeholder="e.g. Starship Block 4"
                :rules="[rules.required]"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="form.description"
                auto-grow
                label="Description"
                placeholder="Describe the rocket's mission, stages, or capabilities..."
                rows="3"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-text-field
                v-model="form.imageUrl"
                label="Image URL (optional)"
                placeholder="https://example.com/rocket.jpg"
                :rules="[rules.optionalUrl]"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.launchCost"
                label="Cost per Launch in USD (optional)"
                placeholder="e.g. 62000000"
                prefix="$"
                :rules="[rules.optionalPositiveNumber]"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.country"
                label="Country Code (optional)"
                placeholder="e.g. USA"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.firstFlight"
                label="First Flight (optional)"
                type="date"
                variant="outlined"
              />
            </v-col>

            <v-col
              class="d-flex align-center ga-4"
              cols="12"
              sm="6"
            >
              <v-switch
                v-model="form.active"
                color="success"
                hide-details
                inset
                label="Active"
              />
              <v-switch
                v-model="form.reusable"
                color="info"
                hide-details
                inset
                label="Reusable"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4">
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

<script lang="ts" setup>
  import { reactive, ref } from 'vue'
  import type { NewRocketInput } from '@/types/rocket'

  defineProps<{
    modelValue: boolean
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    submit: [payload: NewRocketInput]
  }>()

  interface ValidatableForm {
    validate: () => Promise<{ valid: boolean }>
    resetValidation: () => void
  }

  const formRef = ref<ValidatableForm | null>(null)

  function createEmptyForm (): NewRocketInput {
    return {
      fullName: '',
      description: '',
      imageUrl: '',
      launchCost: '',
      country: 'USA',
      firstFlight: '',
      active: true,
      reusable: true,
    }
  }

  const form = reactive<NewRocketInput>(createEmptyForm())

  const rules = {
    required: (value: string) => value.trim().length > 0 || 'Rocket name is required',
    optionalUrl: (value: string) => {
      const trimmed = value.trim()
      if (!trimmed) {
        return true
      }
      try {
        const parsed = new URL(trimmed)
        return parsed.protocol === 'http:' || parsed.protocol === 'https:'
          || 'URL must start with http:// or https://'
      } catch {
        return 'Please enter a valid URL'
      }
    },
    optionalPositiveNumber: (value: string) => {
      const trimmed = value.trim()
      if (!trimmed) {
        return true
      }
      const parsed = Number(trimmed)
      return (Number.isFinite(parsed) && parsed >= 0) || 'Enter a valid non-negative number'
    },
  }

  function resetForm (): void {
    Object.assign(form, createEmptyForm())
    formRef.value?.resetValidation()
  }

  function closeDialog (): void {
    resetForm()
    emit('update:modelValue', false)
  }

  function handleDialogToggle (value: boolean): void {
    if (!value) {
      resetForm()
    }
    emit('update:modelValue', value)
  }

  async function handleSubmit (): Promise<void> {
    if (!formRef.value) {
      return
    }
    const { valid } = await formRef.value.validate()
    if (!valid) {
      return
    }
    emit('submit', { ...form })
    closeDialog()
  }
</script>
