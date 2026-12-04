<template>
  <v-dialog
    v-model="open"
    :fullscreen="smAndDown"
    max-width="640"
    scrollable
  >
    <v-card>
      <v-toolbar
        color="transparent"
        density="comfortable"
      >
        <v-toolbar-title>Add a rocket</v-toolbar-title>
        <v-btn
          aria-label="Close"
          icon="mdi-close"
          @click="open = false"
        />
      </v-toolbar>

      <v-card-text>
        <p class="text-body-2 text-medium-emphasis mb-4">
          The API is read-only, so this rocket is kept only while the app is open.
        </p>

        <v-form
          id="add-rocket-form"
          ref="formRef"
          @submit.prevent="submit"
        >
          <v-text-field
            v-model="form.name"
            :rules="[rules.required, rules.maxLength(100)]"
            label="Name *"
            variant="outlined"
            autofocus
          />
          <v-textarea
            v-model="form.description"
            :rules="[rules.maxLength(1000)]"
            label="Description"
            rows="3"
            variant="outlined"
            auto-grow
          />
          <v-text-field
            v-model="form.imageUrl"
            :rules="[rules.url]"
            label="Image URL"
            placeholder="https://…"
            variant="outlined"
          />
          <v-row dense>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.launchCost"
                :rules="[rules.nonNegativeNumber]"
                label="Cost per launch (USD)"
                min="0"
                prefix="$"
                type="number"
                variant="outlined"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-select
                v-model="form.countryCode"
                :items="COUNTRIES"
                item-title="code"
                item-value="code"
                label="Country"
                placeholder="Select a country"
                variant="outlined"
                clearable
              >
                <template #selection="{ item }">
                  <CountryFlag
                    :code="item.raw.code"
                    class="mr-2"
                  />
                  {{ item.raw.code }}
                </template>
                <template #item="{ item, props: itemProps }">
                  <v-list-item
                    v-bind="itemProps"
                    :subtitle="item.raw.name"
                    :title="item.raw.code"
                  >
                    <template #prepend>
                      <CountryFlag
                        :code="item.raw.code"
                        :width="24"
                        class="mr-3"
                      />
                    </template>
                  </v-list-item>
                </template>
              </v-select>
            </v-col>
          </v-row>
          <v-row dense>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.firstFlight"
                label="First flight"
                type="date"
                variant="outlined"
              />
            </v-col>
            <v-col
              cols="12"
              sm="6"
            >
              <v-select
                v-model="form.rocketType"
                :items="ROCKET_TYPES"
                label="Rocket type"
                placeholder="Select a type"
                variant="outlined"
                clearable
              />
            </v-col>
          </v-row>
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
          form="add-rocket-form"
          type="submit"
          variant="flat"
        >
          Add rocket
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
  import { reactive, ref, watch } from 'vue'
  import { useDisplay } from 'vuetify'
  import CountryFlag from '@/components/common/CountryFlag.vue'
  import { COUNTRIES } from '@/constants/countries'
  import { ROCKET_TYPES } from '@/types/rocket'
  import type { NewRocketInput, RocketType } from '@/types/rocket'

  type FormValue = string | number | null | undefined

  interface RocketForm {
    name: string
    description: string
    imageUrl: string
    launchCost: string | number
    countryCode: string | null
    rocketType: RocketType | null
    firstFlight: string
  }

  const open = defineModel<boolean>({ required: true })
  const emit = defineEmits<{ submit: [rocket: NewRocketInput] }>()

  const { smAndDown } = useDisplay()

  const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)

  const emptyForm = (): RocketForm => ({
    name: '',
    description: '',
    imageUrl: '',
    launchCost: '',
    countryCode: null,
    rocketType: null,
    firstFlight: '',
  })
  const form = reactive<RocketForm>(emptyForm())

  const isBlank = (value: FormValue) => value == null || String(value).trim() === ''

  // Each rule returns `true` when valid or an error message.
  const rules = {
    required: (value: FormValue) => !isBlank(value) || 'This field is required.',
    maxLength: (max: number) => (value: FormValue) =>
      isBlank(value) || String(value).length <= max || `Use at most ${max} characters.`,
    url: (value: FormValue) => {
      if (isBlank(value)) return true
      try {
        const { protocol } = new URL(String(value))
        return protocol === 'http:' || protocol === 'https:' || 'Use an http(s) URL.'
      } catch {
        return 'Enter a valid URL.'
      }
    },
    nonNegativeNumber: (value: FormValue) =>
      isBlank(value) || (Number.isFinite(Number(value)) && Number(value) >= 0) || 'Enter a number of 0 or more.',
  }

  const orNull = (value: FormValue): string | null => (isBlank(value) ? null : String(value).trim())

  // Start with an empty form every time the dialog opens.
  watch(open, isOpen => {
    if (isOpen) Object.assign(form, emptyForm())
  })

  async function submit () {
    const result = await formRef.value?.validate()
    if (!result?.valid) return

    emit('submit', {
      name: form.name.trim(),
      description: orNull(form.description),
      imageUrl: orNull(form.imageUrl),
      launchCost: isBlank(form.launchCost) ? null : Number(form.launchCost),
      countryCode: form.countryCode,
      rocketType: form.rocketType,
      firstFlight: orNull(form.firstFlight),
    })
    open.value = false
  }
</script>
