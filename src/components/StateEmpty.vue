<!--
  StateEmpty.vue

  Shown when a screen has nothing to render but nothing has gone wrong — a
  filter that matches no rocket, or an address with no rocket behind it. It is
  kept apart from `StateError`, which reports a failure and offers a retry.
-->

<template>
  <v-sheet
    class="d-flex flex-column align-center text-center pa-8"
    color="transparent"
  >
    <v-img
      alt=""
      class="mb-2"
      :src="emptyImage"
      :width="180"
    />

    <!--
      Split only so the middle word can carry the brand amber. `aria-label`
      restores it as one phrase, since the spans would otherwise be announced
      as separate fragments.
    -->
    <h2
      aria-label="Data not found"
      class="text-h5 font-weight-bold mb-2"
    >
      <span aria-hidden="true">Data n</span><span
        aria-hidden="true"
        class="text-accent"
      >o</span><span aria-hidden="true">t f</span><span
        aria-hidden="true"
        class="text-accent"
      >ou</span><span aria-hidden="true">nd</span>
    </h2>

    <p
      v-if="message"
      class="text-body-2 text-medium-emphasis mb-6"
      style="max-width: 360px;"
    >
      {{ message }}
    </p>

    <slot />
  </v-sheet>
</template>

<script lang="ts" setup>
  import emptyImage from '@/assets/data-not-found-optimized.png'

  defineProps<{ message?: string | null }>()
</script>
