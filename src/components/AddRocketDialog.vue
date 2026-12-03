<template>
  <v-dialog
    v-model="open"
    theme="light"
    max-width="520"
    :fullscreen="mobile"
  >
    <v-form
      class="dialog"
      @submit.prevent="submit"
    >
      <h2>Add a rocket</h2>
      <p class="dialog__hint">
        The API is read-only, so this rocket only lives until you reload the page.
      </p>
      <v-text-field
        v-model="form.name"
        label="Name"
        :rules="[v => !!v.trim() || 'Give the rocket a name']"
        autofocus
      />
      <v-textarea
        v-model="form.description"
        label="Description (optional)"
        rows="3"
        auto-grow
      />
      <v-text-field
        v-model="form.imageUrl"
        label="Image URL (optional)"
        type="url"
        :rules="[urlRule]"
      />
      <div class="dialog__row">
        <v-text-field
          v-model="form.country"
          label="Country code"
          placeholder="USA"
          maxlength="3"
        />
        <v-text-field
          v-model="form.firstFlight"
          label="First flight"
          type="date"
        />
      </div>
      <v-text-field
        v-model="form.cost"
        label="Cost per launch (USD)"
        type="number"
        min="0"
        :rules="[v => !v || Number(v) >= 0 || 'Must be 0 or more']"
      />
      <div class="dialog__actions">
        <v-btn
          variant="outlined"
          color="primary"
          size="large"
          @click="open = false"
        >
          Cancel
        </v-btn>
        <v-btn
          type="submit"
          color="primary"
          size="large"
        >
          Add rocket
        </v-btn>
      </div>
    </v-form>
  </v-dialog>
</template>

<script lang="ts" setup>
import { reactive, watch } from 'vue'
import { useRocketStore } from '@/stores/rockets'

const open = defineModel<boolean>({ required: true })
defineProps<{ mobile?: boolean }>()
const store = useRocketStore()
const blank = () => ({ name: '', description: '', imageUrl: '', country: '', firstFlight: '', cost: '' })
const form = reactive(blank())

watch(open, o => { if (o) Object.assign(form, blank()) })

const urlRule = (v: string) => !v || /^https?:\/\//i.test(v) || 'Start with http:// or https://'

function submit () {
  const name = form.name.trim()
  if (!name || urlRule(form.imageUrl) !== true) return
  store.add({
    name,
    description: form.description.trim() || undefined,
    imageUrl: form.imageUrl.trim() || undefined,
    country: form.country.trim().toUpperCase() || undefined,
    firstFlight: form.firstFlight || undefined,
    costPerLaunch: Number(form.cost) > 0 ? Number(form.cost) : undefined,
  })
  store.query = ''
  open.value = false
}
</script>

<style scoped>
.dialog { background: #fff; border-radius: 24px; padding: 28px; display: grid; gap: 14px; align-content: start; color: #000; }
.dialog h2 { font-size: 1.7rem; }
.dialog__hint { color: #000; font-size: .9rem; }
.dialog__row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.dialog__actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 6px; }
.dialog__actions .v-btn { min-width: 120px; }
.dialog :deep(.v-field--variant-solo) { background: var(--fog); }
.dialog :deep(.v-field),
.dialog :deep(.v-label),
.dialog :deep(input),
.dialog :deep(textarea) { color: #000; }
.dialog :deep(input::placeholder),
.dialog :deep(textarea::placeholder) { color: #000; opacity: 1; }
</style>
