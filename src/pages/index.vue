<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { useRocketStore } from '@/stores/rocket'

const store = useRocketStore()

const isLoading = computed(() => store.status === 'idle' || store.status === 'loading')
const isReady = computed(() => store.status === 'success')

// tombol clear di Vuetify mengirim null, jadi diubah ke string kosong
const search = computed({
  get: () => store.query,
  set: (value: string | null) => {
    store.query = value ?? ''
  },
})

const showAdd = ref(false)
const snackbar = ref(false)
const addedName = ref('')

onMounted(() => store.loadRockets())

function onAdded(name: string) {
  store.query = '' // biar roket baru pasti kelihatan
  addedName.value = name
  snackbar.value = true
}
</script>

<template>
  <v-container>
    <div class="d-flex align-center flex-wrap ga-2 mb-4">
      <h1 class="text-h5 text-sm-h4 mr-auto">
        SpaceX Rockets
      </h1>
      <v-btn
        v-if="isReady"
        color="primary"
        prepend-icon="mdi-plus"
        @click="showAdd = true"
      >
        Add rocket
      </v-btn>
    </div>

    <v-text-field
      v-if="isReady"
      v-model="search"
      label="Search rockets"
      prepend-inner-icon="mdi-magnify"
      clearable
      hide-details
      class="mb-4"
    />

    <v-row v-if="isLoading">
      <v-col
        v-for="n in 6"
        :key="n"
        cols="12"
        sm="6"
        md="4"
        lg="3"
      >
        <v-skeleton-loader type="image, article" />
      </v-col>
    </v-row>

    <ErrorState
      v-else-if="store.status === 'error'"
      title="Could not load rockets"
      :message="store.error"
      @retry="store.loadRockets(true)"
    />

    <template v-else>
      <v-row v-if="store.filtered.length">
        <v-col
          v-for="rocket in store.filtered"
          :key="rocket.id"
          cols="12"
          sm="6"
          md="4"
          lg="3"
        >
          <RocketCard :rocket="rocket" />
        </v-col>
      </v-row>
      <p
        v-else
        class="text-medium-emphasis text-center py-12"
      >
        No rockets found for "{{ store.query }}".
      </p>
    </template>

    <AddRocketDialog
      v-model="showAdd"
      @added="onAdded"
    />

    <v-snackbar
      v-model="snackbar"
      timeout="3000"
    >
      {{ addedName }} added
    </v-snackbar>
  </v-container>
</template>