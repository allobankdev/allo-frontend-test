<template>
  <v-dialog
    v-model="dialogModel"
    max-width="600"
    scrollable
  >
    <v-card
      class="rocket-form"
      rounded="lg"
      elevation="0"
    >
      <form @submit.prevent="submit">
        <div class="rocket-form__header">
          <div>
            <p class="eyebrow">
              LOCAL ENTRY <span>—</span> NOT SENT TO API
            </p>
            <h2>Add a vehicle</h2>
          </div>
          <button
            type="button"
            class="rocket-form__close"
            aria-label="Close form"
            @click="dialogModel = false"
          >
            ×
          </button>
        </div>

        <div class="rocket-form__fields">
          <label class="form-field form-field--wide">
            <span>VEHICLE NAME <b aria-hidden="true">*</b></span>
            <input
              v-model="draft.name"
              type="text"
              name="name"
              placeholder="e.g. Starship"
              maxlength="100"
              autocomplete="off"
              required
            >
          </label>

          <label class="form-field form-field--wide">
            <span>IMAGE URL</span>
            <input
              v-model="draft.imageUrl"
              type="url"
              name="image-url"
              placeholder="https://"
            >
          </label>

          <label class="form-field form-field--wide">
            <span>DESCRIPTION</span>
            <textarea
              v-model="draft.description"
              name="description"
              rows="3"
              maxlength="1500"
              placeholder="What makes this vehicle notable?"
            />
          </label>

          <label class="form-field">
            <span>COST PER LAUNCH (USD)</span>
            <input
              v-model="draft.launchCost"
              type="number"
              name="launch-cost"
              min="0"
              step="1"
              inputmode="numeric"
              placeholder="Optional"
            >
          </label>

          <label class="form-field">
            <span>COUNTRY CODE</span>
            <input
              v-model="draft.countryCode"
              type="text"
              name="country-code"
              maxlength="8"
              placeholder="e.g. USA"
            >
          </label>

          <label class="form-field">
            <span>FIRST FLIGHT</span>
            <input
              v-model="draft.maidenFlight"
              type="date"
              name="maiden-flight"
            >
          </label>
        </div>

        <div class="rocket-form__footer">
          <p>Saved in this session only.</p>
          <div>
            <button
              type="button"
              class="button button--quiet"
              @click="dialogModel = false"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="button button--solid"
              :disabled="!draft.name.trim()"
            >
              Add to collection <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      </form>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
  import { computed, reactive, watch } from 'vue'
  import type { NewRocket } from '@/types/rocket'

  const props = defineProps<{
    modelValue: boolean
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    save: [rocket: NewRocket]
  }>()

  const dialogModel = computed({
    get: () => props.modelValue,
    set: value => emit('update:modelValue', value),
  })

  const blankDraft = () => ({
    name: '',
    imageUrl: '',
    description: '',
    launchCost: '',
    countryCode: '',
    maidenFlight: '',
  })

  const draft = reactive(blankDraft())

  watch(dialogModel, (isOpen) => {
    if (isOpen) {
      Object.assign(draft, blankDraft())
    }
  })

  function submit() {
    const name = draft.name.trim()
    if (!name) return

    const launchCost = draft.launchCost.trim()

    emit('save', {
      name,
      full_name: name,
      image_url: draft.imageUrl.trim() || null,
      description: draft.description.trim() || null,
      launch_cost: launchCost ? Number(launchCost) : null,
      maiden_flight: draft.maidenFlight || null,
      manufacturer: {
        name: 'SpaceX',
        country_code: draft.countryCode.trim() || null,
      },
    })
    dialogModel.value = false
  }
</script>

<style scoped lang="scss">
  .rocket-form {
    overflow: hidden;
    border: 1px solid var(--allo-border);
    border-radius: 1rem;
    background: var(--allo-surface);
    color: var(--allo-ink);
  }

  .rocket-form__header,
  .rocket-form__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.9rem clamp(1rem, 3vw, 1.5rem);
  }

  .rocket-form__header {
    border-bottom: 1px solid var(--allo-border);

    h2 {
      margin: 0.35rem 0 0;
      font-size: clamp(1.7rem, 4vw, 2.4rem);
      font-weight: 700;
      letter-spacing: -0.045em;
      line-height: 1;
    }
  }

  .eyebrow {
    margin: 0;
    color: var(--allo-muted);
    font-size: 0.65rem;
    letter-spacing: 0.12em;

    span,
    b {
      color: var(--allo-amber);
    }
  }

  .rocket-form__close {
    display: grid;
    width: 2rem;
    height: 2rem;
    place-items: center;
    border: 1px solid var(--allo-border);
    border-radius: 50%;
    background: var(--allo-surface-soft);
    color: inherit;
    cursor: pointer;
    font-size: 1.5rem;
    line-height: 1;

    &:hover,
    &:focus-visible {
      border-color: var(--allo-yellow);
      background: var(--allo-surface-soft);
    }

    &:focus-visible {
      outline: 2px solid var(--allo-yellow);
      outline-offset: 2px;
    }
  }

  .rocket-form__fields {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.7rem;
    padding: 0.9rem clamp(1rem, 3vw, 1.5rem);
  }

  .form-field {
    display: grid;
    gap: 0.3rem;
    color: var(--allo-muted);
    font-size: 0.58rem;
    letter-spacing: 0.1em;

    span b {
      color: var(--allo-amber);
      font-weight: 500;
    }

    input,
    textarea {
      width: 100%;
      min-width: 0;
      padding: 0.55rem 0.65rem;
      border: 1px solid var(--allo-border-strong);
      border-radius: 0.55rem;
      background: var(--allo-surface);
      color: var(--allo-ink);
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 400;
      line-height: 1.35;
      letter-spacing: normal;
      outline: none;

      &:focus {
        border-color: var(--allo-yellow);
        box-shadow: 0 0 0 2px rgb(255 189 34 / 28%);
      }

      &::placeholder {
        color: var(--allo-muted-light);
        opacity: 1;
      }
    }

    textarea {
      resize: vertical;
    }
  }

  .form-field--wide {
    grid-column: 1 / -1;
  }

  .rocket-form__footer {
    border-top: 1px solid var(--allo-border);

    p {
      margin: 0;
      color: var(--allo-muted);
      font-size: 0.68rem;
    }

    > div {
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }
  }

  .button {
    min-height: 2.3rem;
    padding: 0.55rem 0.7rem;
    border: 1px solid var(--allo-border-strong);
    border-radius: 999px;
    background: transparent;
    color: var(--allo-ink);
    cursor: pointer;
    font: inherit;
    font-size: 0.72rem;
    transition: opacity 160ms ease, background-color 160ms ease, color 160ms ease;

    &:focus-visible {
      outline: 2px solid var(--allo-amber);
      outline-offset: 3px;
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 0.45;
    }
  }

  .button--quiet {
    border-color: transparent;
  }

  .button--solid {
    border-color: var(--allo-yellow);
    background: var(--allo-yellow);
    color: var(--allo-ink);

    &:not(:disabled):hover {
      background: var(--allo-yellow-hover);
      border-color: var(--allo-yellow-hover);
    }
  }

  @media (max-width: 540px) {
    .rocket-form__fields {
      grid-template-columns: 1fr;
    }

    .form-field--wide {
      grid-column: auto;
    }

    .rocket-form__footer {
      align-items: flex-start;
      flex-direction: column;

      > div {
        width: 100%;
        justify-content: flex-end;
      }
    }
  }
</style>
