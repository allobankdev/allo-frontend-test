<script setup lang="ts">
import { type Rocket } from "../types/Rocket"
import { ref } from "vue"

const isLoading = ref(false)

const props = defineProps<{
  rocket: Rocket
}>()

function getDriveImageUrl(url: string): string {
  if (!url) return ""
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)|[?&]id=([a-zA-Z0-9_-]+)/)
  const fileId = match?.[1] || match?.[2]
  return fileId ? `https://lh3.googleusercontent.com/d/${fileId}=w1000` : url
}

</script>

<template>
    <div>
        <div class="detail-card">
            <div class="detail-first-container">
                <img
                v-if="rocket.image_url"
                :src="getDriveImageUrl(rocket.image_url)"
                :alt="rocket.name"
                class="detail-image"
                />
                <img
                v-else
                src="../assets/Image-not-found.png"
                alt="Image not found"
                class="detail-image"
                />
                <div class="description-container">
                    <h1>{{ rocket.full_name }}</h1>
                    <p><strong>Launch Cost:</strong> {{ rocket.launch_cost && rocket.launch_cost != '' ? rocket.launch_cost : "N/A" }}</p>
                    <p><strong>Country of Origin:</strong> {{ rocket.manufacturer.country_code && rocket.manufacturer.country_code != '' ? rocket.manufacturer.country_code : "N/A" }}</p>
                    <p><strong>First Flight:</strong> {{ rocket.maiden_flight && rocket.maiden_flight != '' ? rocket.maiden_flight : "N/A" }}</p>
                </div>
            </div>
            <p>{{ rocket.description }}</p>
        </div>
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
.detail-card {
    background-color: white;
    color: black;
    border-radius: 5px;
    padding: 16px ;
    display: flex;
    flex-direction: column;
    gap: 12px;
}
.detail-first-container {
    display: flex;
    gap: 24px
}
.description-container {
    display: flex;
    flex-direction: column;
}
.detail-image {
  max-width: 500px;
  width: 100%;
  border-radius: 10px;
  display: block;
  margin-top: 4px;
}

@media (max-width: 768px) {
  .detail-first-container {
    flex-direction: column
  }
}
</style>