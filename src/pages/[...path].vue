<template>
  <v-container class="py-12">
    <EmptyState
      action-label="Back to Rocket List"
      description="The page you requested does not exist."
      icon="mdi-compass-off-outline"
      title="Page Not Found"
      @action="goHome"
    />
  </v-container>
</template>

<script lang="ts" setup>
  import { useRouter } from 'vue-router'

  const router = useRouter()

  function goHome () {
    router.push('/')
  }
</script>
