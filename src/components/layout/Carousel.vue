<template>
  <div class="carousel" @touchstart.passive="handleTouchStart" @touchend.passive="handleTouchEnd">
    <el-carousel ref="carouselRef" trigger="click" height="700px" arrow="hover">
      <el-carousel-item v-for="item in imgList" :key="item">
        <el-image fit="cover" :src="item" alt=""></el-image>
      </el-carousel-item>
    </el-carousel>
  </div>
</template>

<script setup lang="ts">
import {ref} from "vue";
import {websiteCarousel} from "@/api/website";

const imgList = ref<string[]>([])
const carouselRef = ref<{ next: () => void; prev: () => void }>()
let touchStartX = 0
let touchStartY = 0

const handleTouchStart = (event: TouchEvent) => {
  const touch = event.touches[0]
  touchStartX = touch.clientX
  touchStartY = touch.clientY
}

const handleTouchEnd = (event: TouchEvent) => {
  const touch = event.changedTouches[0]
  const deltaX = touch.clientX - touchStartX
  const deltaY = touch.clientY - touchStartY

  if (Math.abs(deltaX) < 45 || Math.abs(deltaY) > Math.abs(deltaX) * 0.8) {
    return
  }

  if (deltaX < 0) {
    carouselRef.value?.next()
  } else {
    carouselRef.value?.prev()
  }
}

const getWebsiteCarousel = async () => {
  const res = await websiteCarousel()
  if (res.code === 0 && res.data.length !== 0) {
    imgList.value = res.data
  }else{
    imgList.value = [
      // '/image/carousel_1.jpg',
  '/image/carousel_2.jpg',
  '/image/carousel_3.jpg',
  // '/image/carousel_4.jpg',
]
  }
}

getWebsiteCarousel()
</script>

<style scoped lang="scss">
.carousel {
  width: 100%;
  position: relative;
  max-width: 1760px;
  margin: 0 auto;
  padding: 70px 68px 0;
  box-sizing: border-box;

  :deep(.el-carousel) {
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.78);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.28);
    box-shadow: 0 20px 60px rgba(81, 111, 120, 0.12);
    backdrop-filter: blur(22px);
    -webkit-backdrop-filter: blur(22px);
  }

  :deep(.el-carousel__container) {
    height: clamp(460px, 41vw, 760px) !important;
  }

  :deep(.el-image) {
    width: 100%;
    height: 100%;
    display: block;

    .el-image__inner {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  :deep(.el-carousel__arrow) {
    width: 42px;
    height: 42px;
    border: 1px solid rgba(255, 255, 255, 0.68);
    background: rgba(255, 255, 255, 0.36);
    color: rgba(38, 51, 57, 0.72);
    box-shadow: 0 12px 30px rgba(48, 74, 84, 0.13);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
  }

  :deep(.el-carousel__indicators) {
    bottom: 16px;
  }

  :deep(.el-carousel__button) {
    width: 22px;
    height: 4px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.8);
  }
}

@media (max-width: 768px) {
  .carousel {
    padding: 84px 22px 0;
    touch-action: pan-y;

    :deep(.el-carousel) {
      border-radius: 14px;
      box-shadow: 0 12px 34px rgba(72, 96, 112, 0.1);
    }

    :deep(.el-carousel__container) {
      height: clamp(210px, 61vw, 360px) !important;
    }

    :deep(.el-carousel__arrow),
    :deep(.el-carousel__indicators) {
      display: none;
    }
  }
}

@media (max-width: 480px) {
  .carousel {
    padding: 84px 12px 0;
  }
}
</style>
