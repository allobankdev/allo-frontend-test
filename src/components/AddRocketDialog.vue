<template>
  <v-dialog
    max-width="580"
    :model-value="modelValue"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4">
        <div class="d-flex align-center ga-2">
          <v-icon
            color="primary"
            icon="mdi-rocket-launch-outline"
          />
          <span class="text-h6">Add New Rocket</span>
        </div>
        <v-btn
          aria-label="Close dialog"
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
        <v-card-text class="pa-4">
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="fullName"
                label="Rocket Name *"
                placeholder="e.g. Starship Block 4"
                :rules="nameRules"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="description"
                label="Description *"
                placeholder="Describe this launch vehicle..."
                rows="3"
                :rules="descriptionRules"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-text-field
                v-model="imageUrl"
                clearable
                hint="Optional — leave blank to use default rocket placeholder"
                label="Image URL"
                persistent-hint
                placeholder="https://example.com/rocket.jpg"
                :rules="urlRules"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="launchCostInput"
                clearable
                label="Cost per Launch (USD)"
                placeholder="e.g. 67000000"
                prefix="$"
                :rules="costRules"
                type="number"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="countryCode"
                clearable
                label="Country Code"
                placeholder="e.g. USA"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="maidenFlight"
                clearable
                label="First Flight Date"
                type="date"
                variant="outlined"
              />
            </v-col>

            <v-col
              class="d-flex align-center"
              cols="12"
              sm="6"
            >
              <v-switch
                v-model="active"
                color="success"
                hide-details
                inset
                :label="active ? 'Active Vehicle' : 'Retired Vehicle'"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-divider />

        <v-card-actions class="pa-4">
          <v-spacer />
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
            Save Rocket
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
  import { ref } from 'vue'
  import type { NewRocketInput } from '@/types/rocket'

  defineProps<{
    modelValue: boolean
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    'submit': [payload: NewRocketInput]
  }>()

  const formRef = ref<{ validate: () => Promise<{ valid: boolean }>, resetValidation: () => void } | null>(null)

  const fullName = ref('')
  const description = ref('')
  const imageUrl = ref('')
  const launchCostInput = ref('')
  const countryCode = ref('USA')
  const maidenFlight = ref('')
  const active = ref(true)

  const nameRules = [
    (v: string) => Boolean(v && v.trim().length > 0) || 'Rocket name is required',
  ]

  const descriptionRules = [
    (v: string) => Boolean(v && v.trim().length > 0) || 'Description is required',
  ]

  const urlRules = [
    (v: string) => {
      if (!v || !v.trim()) {
        return true
      }
      try {
        const parsed = new URL(v.trim())
        return parsed.protocol === 'http:' || parsed.protocol === 'https:' || 'Enter a valid http(s) URL'
      } catch {
        return 'Enter a valid URL'
      }
    },
  ]

  const costRules = [
    (v: string) => {
      if (v === '' || v === null || v === undefined) {
        return true
      }
      const n = Number(v)
      return (Number.isFinite(n) && n >= 0) || 'Cost must be a non-negative number'
    },
  ]

  function resetForm () {
    fullName.value = ''
    description.value = ''
    imageUrl.value = ''
    launchCostInput.value = ''
    countryCode.value = 'USA'
    maidenFlight.value = ''
    active.value = true
    formRef.value?.resetValidation()
  }

  function handleClose () {
    resetForm()
    emit('update:modelValue', false)
  }

  async function handleSubmit () {
    const result = await formRef.value?.validate()
    if (!result?.valid) {
      return
    }

    const parsedCost = launchCostInput.value !== '' && launchCostInput.value !== null
      ? Number(launchCostInput.value)
      : null

    emit('submit', {
      fullName: fullName.value.trim(),
      description: description.value.trim(),
      imageUrl: imageUrl.value?.trim() || null,
      launchCost: parsedCost !== null && Number.isFinite(parsedCost) ? parsedCost : null,
      countryCode: countryCode.value?.trim() || null,
      maidenFlight: maidenFlight.value?.trim() || null,
      active: active.value,
    })

    resetForm()
    emit('update:modelValue', false)
  }
</script>
