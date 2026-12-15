<template>
  <v-dialog
    max-width="580"
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center pt-5 px-6">
        <v-icon
          class="mr-2"
          color="primary"
          icon="mdi-rocket-launch"
        />
        <span class="text-h6 font-weight-bold">Add New Rocket</span>
        <v-spacer />
        <v-btn
          density="comfortable"
          icon="mdi-close"
          variant="text"
          @click="closeDialog"
        />
      </v-card-title>

      <v-divider />

      <v-form
        ref="formRef"
        @submit.prevent="handleSubmit"
      >
        <v-card-text class="px-6 py-5">
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="form.fullName"
                label="Rocket Name *"
                placeholder="e.g. Starship Block 3"
                :rules="[requiredRule]"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="form.description"
                label="Description *"
                placeholder="Describe this rocket's capabilities and mission profile..."
                rows="3"
                :rules="[requiredRule]"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-text-field
                v-model="form.imageUrl"
                hint="Optional — leave blank to use the default rocket placeholder"
                label="Image URL"
                persistent-hint
                placeholder="https://example.com/rocket.jpg"
                :rules="[optionalUrlRule]"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.launchCost"
                label="Cost per Launch (USD)"
                min="0"
                placeholder="e.g. 67000000"
                prefix="$"
                :rules="[optionalPositiveNumberRule]"
                type="number"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.countryCode"
                label="Country Code"
                placeholder="e.g. USA"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-text-field
                v-model="form.maidenFlight"
                label="First Flight Date"
                type="date"
                variant="outlined"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-divider />

        <v-card-actions class="px-6 py-4">
          <v-spacer />
          <v-btn
            variant="text"
            @click="closeDialog"
          >
            Cancel
          </v-btn>
          <v-btn
            color="primary"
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

<script lang="ts" setup>
  import { reactive, ref, watch } from 'vue'
  import type { NewRocketPayload } from '@/types/rocket'

  const props = defineProps<{
    modelValue: boolean
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    submit: [payload: NewRocketPayload]
  }>()

  const formRef = ref<{ validate: () => Promise<{ valid: boolean }>, resetValidation: () => void } | null>(null)

  const form = reactive({
    fullName: '',
    description: '',
    imageUrl: '',
    launchCost: '',
    countryCode: 'USA',
    maidenFlight: '',
  })

  function resetForm () {
    form.fullName = ''
    form.description = ''
    form.imageUrl = ''
    form.launchCost = ''
    form.countryCode = 'USA'
    form.maidenFlight = ''
    formRef.value?.resetValidation()
  }

  watch(
    () => props.modelValue,
    open => {
      if (open) {
        resetForm()
      }
    },
  )

  function requiredRule (value: string) {
    return (value && value.trim().length > 0) || 'This field is required'
  }

  function optionalUrlRule (value: string) {
    if (!value || !value.trim()) return true
    try {
      const parsed = new URL(value.trim())
      return ['http:', 'https:'].includes(parsed.protocol) || 'Must be a valid http(s) URL'
    } catch {
      return 'Must be a valid URL'
    }
  }

  function optionalPositiveNumberRule (value: string) {
    if (value === '' || value === null || value === undefined) return true
    const num = Number(value)
    return (!Number.isNaN(num) && num >= 0) || 'Cost must be a non-negative number'
  }

  function closeDialog () {
    emit('update:modelValue', false)
  }

  async function handleSubmit () {
    const result = await formRef.value?.validate()
    if (!result?.valid) {
      return
    }

    const parsedCost = form.launchCost.trim() === '' ? null : Number(form.launchCost)

    emit('submit', {
      fullName: form.fullName.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim() || null,
      launchCost: parsedCost !== null && Number.isFinite(parsedCost) ? parsedCost : null,
      countryCode: form.countryCode.trim() || null,
      maidenFlight: form.maidenFlight.trim() || null,
    })

    closeDialog()
  }
</script>
