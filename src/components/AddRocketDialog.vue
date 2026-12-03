<!--
  AddRocketDialog: form for adding a rocket. It only validates and emits the
  input; the parent decides what "adding" means (here: the Pinia store).
-->
<template>
  <v-dialog
    v-model="open"
    max-width="600"
    scrollable
  >
    <v-card title="Add a rocket">
      <v-card-text>
        <v-form
          ref="formRef"
          data-testid="add-rocket-form"
          @submit.prevent="submit"
        >
          <v-text-field
            v-model="form.name"
            label="Name *"
            :rules="[rules.required, rules.maxLength(100)]"
            variant="outlined"
            autofocus
            data-testid="field-name"
          />
          <v-textarea
            v-model="form.description"
            label="Description"
            :rules="[rules.maxLength(1000)]"
            variant="outlined"
            rows="3"
            auto-grow
            data-testid="field-description"
          />
          <v-text-field
            v-model="form.imageUrl"
            label="Image URL"
            placeholder="https://…"
            :rules="[rules.httpUrl]"
            variant="outlined"
            data-testid="field-image"
          />
          <v-row dense>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.costPerLaunch"
                label="Cost per launch (USD)"
                type="number"
                min="0"
                prefix="$"
                :rules="[rules.positiveNumber]"
                variant="outlined"
                data-testid="field-cost"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.country"
                label="Country code"
                placeholder="USA"
                hint="2 or 3 letter code"
                :rules="[rules.countryCode]"
                variant="outlined"
                data-testid="field-country"
              />
            </v-col>
          </v-row>
          <v-text-field
            v-model="form.firstFlight"
            label="First flight"
            type="date"
            variant="outlined"
            data-testid="field-first-flight"
          />
        </v-form>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn
          variant="text"
          @click="open = false"
        >
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          variant="flat"
          data-testid="add-rocket-submit"
          @click="submit"
        >
          Add rocket
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
  import { reactive, ref, watch } from 'vue'
  import type { NewRocketInput } from '@/models/rocket'

  const open = defineModel<boolean>({ required: true })
  const emit = defineEmits<{ add: [input: NewRocketInput] }>()

  interface FormState {
    name: string
    description: string
    imageUrl: string
    costPerLaunch: string
    country: string
    firstFlight: string
  }

  const emptyForm = (): FormState => ({
    name: '', description: '', imageUrl: '', costPerLaunch: '', country: '', firstFlight: '',
  })

  const form = reactive<FormState>(emptyForm())
  const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)

  type Rule = (value: string | null) => true | string
  const isBlank = (v: string | null) => v === null || v.trim() === ''

  const rules = {
    required: (v => !isBlank(v) || 'Name is required') as Rule,
    maxLength: (max: number): Rule => v => (v ?? '').length <= max || `At most ${max} characters`,
    httpUrl: (v => isBlank(v) || /^https?:\/\/\S+$/i.test(v!.trim()) || 'Must start with http:// or https://') as Rule,
    positiveNumber: (v => isBlank(v) || (Number(v) > 0 && Number.isFinite(Number(v))) || 'Must be a positive number') as Rule,
    countryCode: (v => isBlank(v) || /^[a-z]{2,3}$/i.test(v!.trim()) || 'Use a 2 or 3 letter code, e.g. USA') as Rule,
  }

  // Start with a clean form every time the dialog opens.
  watch(open, isOpen => {
    if (isOpen) Object.assign(form, emptyForm())
  })

  async function submit () {
    const result = await formRef.value?.validate()
    if (!result?.valid) return

    emit('add', {
      name: form.name,
      description: form.description,
      imageUrl: form.imageUrl,
      costPerLaunch: isBlank(form.costPerLaunch) ? null : Number(form.costPerLaunch),
      country: form.country,
      firstFlight: form.firstFlight,
    })
    open.value = false
  }
</script>
