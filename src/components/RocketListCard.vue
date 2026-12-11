<script setup lang="ts">
import { type Rocket } from "../types/Rocket"

const props = defineProps<{
  rocket: Rocket
}>()

</script>

<template>
    <div class="card-margin">
        <div class="card-container">
            <div class="image-container" v-if="rocket.image_url && rocket.image_url != ''"> 
                <img :src="rocket.image_url" class="rocket-image" alt="Loaded from URL" />
            </div>
            <div class="image-container" v-else>
                <img class="rocket-image" src="../assets/Image-not-found.png" alt="Image not found"/>
            </div>
            <div class="card-description">
                <div class="card-name-container">
                    <b class="card-name">{{ rocket.full_name }}</b>
                    <p class="justify">{{ rocket.description }}</p>
                </div>
                <div class="router-container">
                    <RouterLink class="router-style" :to="`/details/${rocket.id}`">View Details</RouterLink>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.justify {
    text-align: justify;
}

.image-container {
    display: flex;
    align-items: center;
    justify-content: start;
    width: 250px;
    flex-shrink: 0
}

.router-style {
    background-color: black;
    color: white;
    border-radius: 4px;
    padding: 4px 8px 4px 8px;
    text-decoration: none;
}

.router-style:visited {
    color: white;
    text-decoration: none
}

.card-container {
    display: flex;
    gap: 12px;
    align-items: stretch;
    height: 220px;
}

.card-name {
    font-size: x-large;
    margin-bottom: 6px
}

.card-name-container {
    display: flex;
    flex-direction: column
}

.rocket-image {
  width: 100%;
  height: 100%;     
  object-fit: cover; 
  display: block;
  justify-content: start;
  border-top-left-radius: 12px;
  border-bottom-left-radius: 12px
}

.card-margin {
    background-color: white;
    color: black;
    margin-bottom: 30px;
    border-radius: 12px
}

.card-description {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    margin: 12px 24px 12px 4px;
    flex: 1
}

.router-container {
    display: flex;
    justify-content: end;
    align-items: center;
}

@media (max-width: 768px) {
  .card-margin {
    height: 150px;
    gap: 0;
    font-size: 60%
  }

  .card-name {
    font-size: 150%
  }

  .card-container {
    height: 150px;
    gap: 6px
  }

  .rocket-image {
    height: 150px;
  }

  .image-container {
    width: 180px
  }
}

@media (max-width: 512px) {
  .card-margin {
    height: 100px;
    gap: 0;
    font-size: 60%
  }

  .card-name {
    font-size: 175%
  }

  .card-container {
    height: 100px;
    gap: 6px
  }

  .rocket-image {
    height: 100px
  }

  .image-container {
    width: 100px
  }

  .justify {
    display: none
  }
}
</style>