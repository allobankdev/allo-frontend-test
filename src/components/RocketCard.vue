<script setup lang="ts">
import type { Rocket } from '@/types/rocket';

defineProps<{
    rocket: Rocket;
    index: number;
}>()

const emit = defineEmits<{
    select: [id: number]
}>()
</script>
<template>
  <div
    :style="{
      display: 'flex', flexDirection: 'column', gap: '5px', padding: '4px', backgroundColor: index % 2 === 0 ? 'grey' : 'lightgrey', color: index % 2 != 0 ? 'grey' : 'lightgrey', flex: '1 1 250px',
      maxWidth: '100%', alignItems: 'center'
    }"
  >
    <div>Rocket Name: {{ rocket.full_name || 'Unknown Rocket' }}</div>
    <Image
      :src="rocket?.image_url"
      :alt="rocket.full_name"
    />
    <div>Description: {{ rocket.description || 'Description not yet available' }}</div>

    <button @click="emit('select', rocket.id)">
      View Details
    </button>
  </div>
</template>