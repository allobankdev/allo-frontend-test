<script lang="ts" setup>
import { reactive, ref, watch } from 'vue'
import type { VForm } from 'vuetify/components'
import { useRocketStore } from '@/stores/rocket'

const open = defineModel<boolean>({ required: true })
const emit = defineEmits<{ added: [name: string] }>()

const store = useRocketStore()
const formRef = ref<InstanceType<typeof VForm> | null>(null)

const emptyForm = () => ({
  name: '',
  description: '',
  imageUrl: '',
  launchCost: '',
  country: '',
  firstFlight: '',
})
const form = reactive(emptyForm())

const rules = {
  required: (v: string) => !!v.trim() || 'Required',
  url: (v: string) => {
    if (!v.trim()) return true
    try {
      return ['http:', 'https:'].includes(new URL(v).protocol) || 'Use an http(s) link'
    } catch {
      return 'Not a valid URL'
    }
  },
  cost: (v: string) =>
    !v.trim() || (Number.isFinite(Number(v)) && Number(v) >= 0) || 'Must be 0 or more',
}

// form selalu bersih tiap dialog dibuka
watch(open, (isOpen) => {
  if (!isOpen) return
  Object.assign(form, emptyForm())
  formRef.value?.resetValidation()
})

async function submit() {
  const result = await formRef.value?.validate()
  if (!result?.valid) return

  store.addRocket({
    name: form.name,
    description: form.description,
    imageUrl: form.imageUrl,
    launchCost: form.launchCost.trim() ? Number(form.launchCost) : null,
    country: form.country,
    firstFlight: form.firstFlight,
  })
  emit('added', form.name.trim())
  open.value = false
}
</script>

<template>
  <v-dialog
    v-model="open"
    max-width="520"
  >
    <v-card title="Add rocket">
      <v-card-text>
        <v-form
          ref="formRef"
          @submit.prevent="submit"
        >
          <v-text-field
            v-model="form.name"
            label="Name *"
            :rules="[rules.required]"
            autofocus
          />
          <v-textarea
            v-model="form.description"
            label="Description"
            rows="3"
            auto-grow
          />
          <v-text-field
            v-model="form.imageUrl"
            label="Image URL"
            :rules="[rules.url]"
          />
          <v-text-field
            v-model="form.launchCost"
            label="Cost per launch (USD)"
            type="number"
            min="0"
            :rules="[rules.cost]"
          />
          <v-text-field
            v-model="form.country"
            label="Country"
            hint="e.g. USA"
            persistent-hint
          />
          <v-text-field
            v-model="form.firstFlight"
            label="First flight"
            type="date"
            class="mt-2"
          />
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="open = false">
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          variant="flat"
          @click="submit"
        >
          Add
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>