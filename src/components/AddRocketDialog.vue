<template>
  <v-dialog
    :model-value="modelValue"
    max-width="580"
    persistent
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card
      class="rounded-lg"
      color="surface"
    >
      <v-card-title class="d-flex align-center justify-space-between pa-5 pb-3">
        <span class="text-h6 font-weight-bold">Add New Rocket</span>
        <v-btn
          icon="mdi-close"
          size="small"
          variant="text"
          @click="handleClose"
        />
      </v-card-title>

      <v-divider />

      <v-form
        ref="formRef"
        @submit.prevent="handleSubmit"
      >
        <v-card-text class="pa-5">
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="form.fullName"
                :rules="[rules.required]"
                label="Rocket Name *"
                placeholder="e.g., Falcon 9 Block 6"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="form.description"
                label="Description"
                placeholder="Brief overview of the launch vehicle..."
                rows="3"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-text-field
                v-model="form.imageUrl"
                :rules="[rules.optionalUrl]"
                label="Image URL (optional)"
                placeholder="https://example.com/rocket.jpg"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.launchCost"
                :rules="[rules.optionalPositiveNumber]"
                label="Cost per Launch (USD)"
                placeholder="e.g., 67000000"
                prefix="$"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.country"
                label="Country Code"
                placeholder="e.g., USA"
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

        <v-card-actions class="pa-4 justify-end">
          <v-btn
            variant="text"
            @click="handleClose"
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
  import type { CreateRocketInput } from '@/types/rocket'

  defineProps<{
    modelValue: boolean
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    created: [payload: CreateRocketInput]
  }>()

  const formRef = ref<{ validate: () => Promise<{ valid: boolean }>, resetValidation: () => void } | null>(null)

  const form = reactive<CreateRocketInput>({
    fullName: '',
    description: '',
    imageUrl: '',
    launchCost: '',
    country: 'USA',
    maidenFlight: '',
  })

  const rules = {
    required: (value: string) => (Boolean(value && value.trim())) || 'Rocket name is required',
    optionalUrl: (value: string) => {
      if (!value || !value.trim()) return true
      try {
        const parsed = new URL(value.trim())
        return parsed.protocol === 'http:' || parsed.protocol === 'https:' || 'Enter a valid http(s) URL'
      } catch {
        return 'Enter a valid URL'
      }
    },
    optionalPositiveNumber: (value: string) => {
      if (!value || !value.trim()) return true
      const num = Number(value)
      return (!Number.isNaN(num) && num >= 0) || 'Enter a valid non-negative number'
    },
  }

  function resetForm () {
    form.fullName = ''
    form.description = ''
    form.imageUrl = ''
    form.launchCost = ''
    form.country = 'USA'
    form.maidenFlight = ''
    formRef.value?.resetValidation()
  }

  function handleClose () {
    resetForm()
    emit('update:modelValue', false)
  }

  async function handleSubmit () {
    const result = await formRef.value?.validate()
    if (!result?.valid) return

    emit('created', { ...form })
    resetForm()
    emit('update:modelValue', false)
  }
</script>
