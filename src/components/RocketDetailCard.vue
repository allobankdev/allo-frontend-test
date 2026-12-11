<script setup lang="ts">
import { type Rocket } from "../types/Rocket"

const props = defineProps<{
  rocket: Rocket
}>()

</script>

<template>
    <div>
        <p>Name: {{ rocket.full_name }}</p>
        <p>Description: {{ rocket.description }}</p>
        <p v-if="rocket.launch_cost && rocket.launch_cost != ''">
            Launch Cost: {{ rocket.launch_cost }}
        </p>
        <p v-else>Launch Cost: N/A</p>
        <p>Country: {{ rocket.manufacturer.country_code }}</p>
        <p v-if="rocket.maiden_flight" && rocket.launch_cost != ''">
            First Flight: {{ rocket.maiden_flight }}
        </p>
        <p v-else>First Flight: N/A</p>
        <p v-if="rocket.image_url && rocket.image_url != ''">Image: 
            <img :src="rocket.image_url" class="rocket-image" alt="Loaded from URL" />
        </p>
    </div>
</template>

<style scoped>
.rocket-image {
  width: 250px;       /* Adjust width as needed */
  height: 180px;      /* Optional: fixes height */
  object-fit: cover;  /* Prevents image stretching/distortion */
  display: block;     /* Forces image onto its own line */
  border-radius: 8px; /* Optional: rounded corners */
}
</style>