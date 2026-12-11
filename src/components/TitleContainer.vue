<template>
    <div class="title-container">
        <div class="title">
            <img class="spacex-image" src="./../assets/spacex-full-logo.png" alt="SpaceX logo"/>
            <div class="rocket-writing">
                <div>
                    Rockets
                </div>
            </div>
        </div>
        <div class="watermark">
        By Marvin Scifo Yehezkiel Hutahaean
        </div>
    </div>
</template>

<style scoped>
.title-container {
  margin-bottom: 60px
}

.spacex-image {
  width: 200px;      
  height: 40px;
  filter: brightness(0) invert(1);
  display: block;
}

.watermark {
  font-size: xx-small;
  display: flex;
  align-items: center;
  justify-content: center;
}

.title {
  font-size: xx-large;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  margin-bottom: 12px
}

.rocket-writing {
  line-height: 0.85;
  margin: 0;
}
</style>