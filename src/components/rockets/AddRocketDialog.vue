<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRocketStore } from '@/stores/rocketStore'
import {
  toCreateRocketInput,
  validateCountryCode,
  validateDescription,
  validateImageUrl,
  validateLaunchCost,
  validateMaidenFlight,
  validateRocketName,
} from '@/utils/rocketValidation'

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

const store = useRocketStore()
const formRef = ref<{ validate: () => Promise<{ valid: boolean }>, resetValidation: () => void } | null>(null)

const form = reactive({
  fullName: '',
  description: '',
  launchCost: '',
  countryCode: 'USA',
  maidenFlight: '',
  imageUrl: '',
})

const isOpen = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})

function resetForm (): void {
  form.fullName = ''
  form.description = ''
  form.launchCost = ''
  form.countryCode = 'USA'
  form.maidenFlight = ''
  form.imageUrl = ''
  formRef.value?.resetValidation()
}

function close (): void {
  isOpen.value = false
}

async function save (): Promise<void> {
  const result = await formRef.value?.validate()
  if (!result?.valid) return

  store.addCustomRocket(toCreateRocketInput(form))
  close()
}

watch(() => props.modelValue, (open) => {
  if (!open) resetForm()
})
</script>

<template>
  <v-dialog
    v-model="isOpen"
    max-width="560"
  >
    <v-card rounded="sm">
      <v-card-title class="text-h6">
        Add New Rocket
      </v-card-title>
      <v-card-subtitle>
        Saved locally in the current application session.
      </v-card-subtitle>

      <v-card-text>
        <v-form
          ref="formRef"
          @submit.prevent="save"
        >
          <v-text-field
            v-model="form.fullName"
            class="mb-2"
            density="comfortable"
            label="Rocket Name *"
            :rules="[validateRocketName]"
            variant="outlined"
          />

          <v-textarea
            v-model="form.description"
            class="mb-2"
            density="comfortable"
            label="Description *"
            placeholder="Brief overview of the launcher's capabilities and mission profile..."
            :rules="[validateDescription]"
            rows="3"
            variant="outlined"
          />

          <v-row dense>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.launchCost"
                density="comfortable"
                hint="Leave empty if undisclosed"
                label="Cost per Launch (USD)"
                min="0"
                prefix="$"
                :rules="[validateLaunchCost]"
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
                density="comfortable"
                label="Country Code"
                maxlength="3"
                placeholder="USA"
                :rules="[validateCountryCode]"
                variant="outlined"
              />
            </v-col>
          </v-row>

          <v-row dense>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.maidenFlight"
                density="comfortable"
                label="First Flight Date"
                :rules="[validateMaidenFlight]"
                type="date"
                variant="outlined"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.imageUrl"
                density="comfortable"
                label="Image URL"
                placeholder="https://..."
                :rules="[validateImageUrl]"
                type="url"
                variant="outlined"
              />
            </v-col>
          </v-row>

          <div class="d-flex justify-end ga-2 mt-4">
            <v-btn
              variant="text"
              @click="close"
            >
              Cancel
            </v-btn>
            <v-btn
              color="primary"
              type="submit"
            >
              Save Rocket
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>
