<template>
  <v-dialog
    max-width="600"
    :model-value="modelValue"
    @update:model-value="handleDialogToggle"
  >
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between px-6 pt-5 pb-2">
        <span class="text-h6 font-weight-bold">Add New Rocket</span>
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
        <v-card-text class="px-6 py-5">
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="form.name"
                label="Rocket Name *"
                placeholder="e.g. Falcon Heavy Block 5"
                :rules="nameRules"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="form.description"
                label="Description *"
                placeholder="Describe the rocket's capabilities and mission profile"
                rows="3"
                :rules="descriptionRules"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <div class="d-flex align-center justify-space-between mb-2">
                <span class="text-body-2 font-weight-medium text-medium-emphasis">
                  Rocket Image (optional)
                </span>
                <v-btn-toggle
                  v-model="imageSourceMode"
                  color="primary"
                  density="compact"
                  mandatory
                  variant="outlined"
                >
                  <v-btn
                    prepend-icon="mdi-upload"
                    size="small"
                    value="upload"
                  >
                    Upload
                  </v-btn>
                  <v-btn
                    prepend-icon="mdi-link"
                    size="small"
                    value="url"
                  >
                    URL
                  </v-btn>
                </v-btn-toggle>
              </div>

              <v-file-input
                v-if="imageSourceMode === 'upload'"
                v-model="imageFile"
                accept="image/*"
                clearable
                :error-messages="fileReadError"
                hint="PNG, JPG, WebP, or GIF up to 5 MB"
                label="Choose image file"
                persistent-hint
                prepend-icon=""
                prepend-inner-icon="mdi-image-plus"
                :rules="imageFileRules"
                show-size
                variant="outlined"
                @update:model-value="handleFileChange"
              />

              <v-text-field
                v-else
                v-model="form.imageUrl"
                hint="Optional: provide a valid http:// or https:// image URL"
                label="Image URL"
                persistent-hint
                placeholder="https://example.com/rocket.jpg"
                :rules="imageUrlRules"
                variant="outlined"
              />

              <div
                v-if="previewImageUrl"
                class="mt-3"
              >
                <div class="text-caption text-medium-emphasis mb-1">
                  Preview
                </div>
                <v-sheet
                  border
                  class="overflow-hidden"
                  max-width="220"
                  rounded="md"
                >
                  <RocketImage
                    alt="Selected rocket preview"
                    :aspect-ratio="4 / 3"
                    :src="previewImageUrl"
                  />
                </v-sheet>
              </div>
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                inputmode="numeric"
                label="Cost per Launch (USD)"
                :model-value="form.launchCost"
                placeholder="e.g. 67,000,000"
                prefix="$"
                :rules="costRules"
                type="text"
                variant="outlined"
                @update:model-value="handleCostInput"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-select
                v-model="form.country"
                clearable
                :items="countryOptions"
                label="Country Code"
                prepend-inner-icon="mdi-earth"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-text-field
                v-model="form.firstFlight"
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
import { computed, reactive, ref, watch } from 'vue'
import RocketImage from '@/components/RocketImage.vue'
import type { NewRocketInput } from '@/types/rocket'

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024

interface VFormInstance {
  validate: () => Promise<{ valid: boolean }>
  resetValidation: () => void
}

const DEFAULT_COUNTRIES = [
  'USA',
  'CHN',
  'RUS',
  'EUR',
  'FRA',
  'JPN',
  'IND',
  'GBR',
  'DEU',
  'NZL',
  'KOR',
]

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    countries?: string[]
  }>(),
  {
    countries: () => [],
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: [payload: NewRocketInput]
}>()

const formRef = ref<VFormInstance | null>(null)
const imageSourceMode = ref<'upload' | 'url'>('upload')
const imageFile = ref<File | File[] | null>(null)
const uploadedImageDataUrl = ref<string | null>(null)
const fileReadError = ref<string | undefined>(undefined)

const form = reactive({
  name: '',
  description: '',
  imageUrl: '',
  launchCost: '',
  country: null as string | null,
  firstFlight: '',
})

const countryOptions = computed<string[]>(() => {
  const merged = new Set([...DEFAULT_COUNTRIES, ...props.countries])
  return Array.from(merged).sort((a, b) => a.localeCompare(b))
})

const previewImageUrl = computed<string | null>(() => {
  if (imageSourceMode.value === 'upload') {
    return uploadedImageDataUrl.value
  }
  const trimmed = form.imageUrl.trim()
  return trimmed ? trimmed : null
})

const nameRules = [
  (v: string) => Boolean(v?.trim()) || 'Rocket name is required',
  (v: string) =>
    v.trim().length >= 2 || 'Rocket name must be at least 2 characters',
]

const descriptionRules = [
  (v: string) => Boolean(v?.trim()) || 'Description is required',
  (v: string) =>
    v.trim().length >= 10 || 'Description must be at least 10 characters',
]

const imageUrlRules = [
  (v: string) => {
    const trimmed = v?.trim()
    if (!trimmed) {
      return true
    }
    try {
      const parsed = new URL(trimmed)
      return (
        parsed.protocol === 'http:' ||
        parsed.protocol === 'https:' ||
        'Image URL must use http:// or https://'
      )
    } catch {
      return 'Please enter a valid URL'
    }
  },
]

const imageFileRules = [
  (value: File | File[] | null | undefined) => {
    const file = Array.isArray(value) ? value[0] : value
    if (!file) {
      return true
    }
    if (!file.type.startsWith('image/')) {
      return 'Please select a valid image file'
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return 'Image must be 5 MB or smaller'
    }
    return true
  },
]

const costRules = [
  (v: string) => {
    const cleaned = String(v ?? '').replace(/,/g, '').trim()
    if (!cleaned) {
      return true
    }
    const num = Number(cleaned)
    return (
      (Number.isFinite(num) && num >= 0) ||
      'Cost must be a non-negative number'
    )
  },
]

function handleCostInput (value: string): void {
  const digits = String(value ?? '').replace(/[^\d]/g, '')
  form.launchCost = digits ? Number(digits).toLocaleString('en-US') : ''
}

function handleFileChange (value: File | File[] | null): void {
  fileReadError.value = undefined
  const file = Array.isArray(value) ? value[0] : value

  if (!file) {
    uploadedImageDataUrl.value = null
    return
  }

  if (!file.type.startsWith('image/') || file.size > MAX_IMAGE_SIZE_BYTES) {
    uploadedImageDataUrl.value = null
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    uploadedImageDataUrl.value =
      typeof reader.result === 'string' ? reader.result : null
  }
  reader.onerror = () => {
    uploadedImageDataUrl.value = null
    fileReadError.value = 'Failed to read the selected image file'
  }
  reader.readAsDataURL(file)
}

function resetForm (): void {
  form.name = ''
  form.description = ''
  form.imageUrl = ''
  form.launchCost = ''
  form.country = null
  form.firstFlight = ''
  imageSourceMode.value = 'upload'
  imageFile.value = null
  uploadedImageDataUrl.value = null
  fileReadError.value = undefined
  formRef.value?.resetValidation()
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      resetForm()
    }
  }
)

function closeDialog (): void {
  emit('update:modelValue', false)
  resetForm()
}

function handleDialogToggle (value: boolean): void {
  if (!value) {
    closeDialog()
    return
  }
  emit('update:modelValue', true)
}

async function handleSubmit (): Promise<void> {
  const result = await formRef.value?.validate()
  if (result && !result.valid) {
    return
  }

  const cleanedCost = String(form.launchCost ?? '').replace(/,/g, '').trim()
  const parsedCost = cleanedCost ? Number(cleanedCost) : null
  const resolvedImageUrl =
    imageSourceMode.value === 'upload'
      ? uploadedImageDataUrl.value ?? undefined
      : form.imageUrl.trim() || undefined

  emit('submit', {
    name: form.name.trim(),
    description: form.description.trim(),
    imageUrl: resolvedImageUrl,
    launchCost:
      parsedCost !== null && Number.isFinite(parsedCost) ? parsedCost : null,
    country: form.country?.trim() || undefined,
    firstFlight: form.firstFlight.trim() || undefined,
  })

  closeDialog()
}
</script>
