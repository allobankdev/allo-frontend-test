<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { NewRocketPayload } from '@/types/rocket'

const modelValue = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  submit: [payload: NewRocketPayload]
}>()

const formRef = ref<{ validate: () => Promise<{ valid: boolean }>; resetValidation: () => void } | null>(null)

const form = reactive<NewRocketPayload>({
  full_name: '',
  description: '',
  image_url: '',
  launch_cost: '',
  country_code: '',
  maiden_flight: '',
})

const nameRules = [
  (v: string) => Boolean(v && v.trim().length > 0) || 'Rocket name is required',
]

function resetForm() {
  form.full_name = ''
  form.description = ''
  form.image_url = ''
  form.launch_cost = ''
  form.country_code = ''
  form.maiden_flight = ''
  formRef.value?.resetValidation()
}

function closeDialog() {
  resetForm()
  modelValue.value = false
}

async function handleSubmit() {
  if (!formRef.value) return
  const { valid } = await formRef.value.validate()
  if (!valid) return

  emit('submit', { ...form })
  closeDialog()
}
</script>

<template>
  <v-dialog
    v-model="modelValue"
    max-width="540"
    scrollable
    persistent
  >
    <v-card rounded="xl">
      <v-card-title class="d-flex align-center justify-space-between px-6 py-4">
        <div class="d-flex align-center ga-3">
          <v-avatar
            color="primary"
            variant="tonal"
            size="38"
            rounded="lg"
          >
            <v-icon
              icon="mdi-rocket-launch-outline"
              size="20"
            />
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold lh-1">
              Add New Rocket
            </div>
            <div class="text-caption text-medium-emphasis font-weight-regular">
              Add a custom SpaceX vehicle to the list
            </div>
          </div>
        </div>

        <v-btn
          icon="mdi-close"
          variant="text"
          size="small"
          @click="closeDialog"
        />
      </v-card-title>

      <v-divider />

      <v-card-text class="px-6 py-5">
        <v-form
          ref="formRef"
          @submit.prevent="handleSubmit"
        >
          <v-text-field
            v-model="form.full_name"
            :rules="nameRules"
            label="Full Name *"
            placeholder="e.g., Starship Block 3"
            prepend-inner-icon="mdi-rocket-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            hide-details="auto"
            class="mb-4"
          />

          <v-textarea
            v-model="form.description"
            label="Description"
            placeholder="Brief description of the launch vehicle..."
            rows="2"
            no-resize
            variant="outlined"
            rounded="lg"
            density="comfortable"
            hide-details="auto"
            class="mb-4"
          />

          <v-text-field
            v-model="form.image_url"
            label="Image URL"
            placeholder="https://example.com/rocket.jpg"
            prepend-inner-icon="mdi-image-outline"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            hide-details="auto"
            class="mb-4"
          />

          <v-row dense>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.launch_cost"
                label="Launch Cost (USD)"
                placeholder="e.g., 67000000"
                prepend-inner-icon="mdi-currency-usd"
                type="number"
                variant="outlined"
                rounded="lg"
                density="comfortable"
                hide-details="auto"
                class="mb-4"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.country_code"
                label="Country Code"
                placeholder="e.g., USA"
                prepend-inner-icon="mdi-earth"
                maxlength="3"
                variant="outlined"
                rounded="lg"
                density="comfortable"
                hide-details="auto"
                class="mb-4"
              />
            </v-col>
          </v-row>

          <v-text-field
            v-model="form.maiden_flight"
            label="First Flight (Maiden Flight)"
            prepend-inner-icon="mdi-calendar"
            type="date"
            variant="outlined"
            rounded="lg"
            density="comfortable"
            hide-details="auto"
          />
        </v-form>
      </v-card-text>

      <v-divider />

      <v-card-actions class="px-6 py-4 justify-end ga-2">
        <v-btn
          variant="text"
          color="secondary"
          rounded="pill"
          class="text-none px-4"
          @click="closeDialog"
        >
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          variant="flat"
          rounded="pill"
          prepend-icon="mdi-check"
          class="text-none font-weight-medium px-5"
          @click="handleSubmit"
        >
          Save Rocket
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.lh-1 {
  line-height: 1.25;
}
</style>
