<template>
  <StateFeedback
    action-label="Back to Rockets"
    message="The page you requested does not exist."
    mode="error"
    :show-retry="false"
    title="Page not found"
    @action="router.push('/')"
  />
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>
