<script setup lang="ts">
import { type Rocket } from "../types/Rocket"

const props = defineProps<{
  rocket: Rocket
}>()

</script>

<template>
    <div class="card-margin">
        <p>Name: {{ rocket.full_name }}</p>
        <p>Description: {{ rocket.description }}</p>
        <p v-if="rocket.image_url && rocket.image_url != ''">Image: 
            <img :src="rocket.image_url" class="rocket-image" alt="Loaded from URL" />
        </p>
        <RouterLink :to="`/details/${rocket.id}`">View Details</RouterLink>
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

.card-margin {
    margin-bottom: 30px
}
</style>