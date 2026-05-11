<template>
  <el-card class="advertisement">
    <el-row class="title">独家推广</el-row>
    <el-carousel class="ad-carousel" :interval="5000" height="220px" arrow="hover">
      <el-carousel-item v-for="advertisement in advertisementList" :key="advertisement" @click="handleAdverisementClick(advertisement)">
        <el-image class="ad-image" :src="advertisement.ad_image" fit="cover" alt=""></el-image>
        <div class="ad-info">
          <div class="ad-title">{{ advertisement.title }}</div>
          <div class="ad-desc" line-clamp="2">{{ advertisement.content }}</div>
        </div>
      </el-carousel-item>
    </el-carousel>
    <!-- 移动端用简洁卡片替代 card 轮播，避免窄屏挤压变形 -->
    <div class="ad-mobile-list">
      <div class="ad-mobile-card" v-for="advertisement in advertisementList" :key="advertisement.title" @click="handleAdverisementClick(advertisement)">
        <el-image class="ad-mobile-image" :src="advertisement.ad_image" fit="cover" alt=""/>
        <div class="ad-mobile-content">
          <div class="ad-mobile-title">{{ advertisement.title }}</div>
          <div class="ad-mobile-desc" line-clamp="2">{{ advertisement.content }}</div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import {ref} from "vue";
import {type Advertisement, advertisementInfo} from "@/api/advertisement";

const advertisementList = ref<Advertisement[]>()
const getAdvertisementList = async () => {
  const res = await advertisementInfo()
  if (res.code == 0) {
    advertisementList.value = res.data.list
  }
}
getAdvertisementList()

const handleAdverisementClick = (advertisement: Advertisement) => {
  window.open(advertisement.link)
}
</script>

<style scoped lang="scss">
.advertisement {
  margin-bottom: 20px;

  .title {
    font-size: 22px;
    font-weight: 600;
    margin-bottom: 16px;
  }

  :deep(.el-card__body) {
    padding: 24px 26px 26px;
  }

  :deep(.el-carousel__item) {
    display: grid;
    grid-template-columns: minmax(260px, 42%) 1fr;
    align-items: center;
    gap: 24px;
    padding: 18px;
    box-sizing: border-box;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 10px;
    background: linear-gradient(135deg, #ffffff 0%, #f8fbff 100%);
    cursor: pointer;
  }

  .ad-image {
    width: 100%;
    height: 184px;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 8px 22px rgba(31, 45, 61, 0.08);
  }

  .ad-info {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .ad-title {
    color: var(--el-text-color-primary);
    font-size: 20px;
    font-weight: 600;
    line-height: 1.35;
  }

  .ad-desc {
    color: var(--el-text-color-regular);
    font-size: 15px;
    line-height: 1.7;
  }

  :deep(.el-carousel__indicators) {
    bottom: 8px;
  }

  :deep(.el-carousel__button) {
    width: 18px;
    height: 3px;
    border-radius: 999px;
  }

  .ad-mobile-list {
    display: none;
  }
}

@media (max-width: 768px) {
  .advertisement {
    :deep(.el-card__body) {
      padding: 14px;
    }

    .title {
      font-size: 18px;
      margin-bottom: 12px;
    }

    .ad-carousel {
      display: none;
    }

    .ad-mobile-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .ad-mobile-card {
      display: flex;
      gap: 12px;
      padding: 12px;
      border: 1px solid var(--el-border-color-lighter);
      border-radius: 8px;
      background-color: #fff;
      cursor: pointer;
    }

    .ad-mobile-image {
      width: 116px;
      height: 82px;
      flex: 0 0 116px;
      border-radius: 6px;
      overflow: hidden;
    }

    .ad-mobile-content {
      min-width: 0;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 6px;
      text-align: left;
    }

    .ad-mobile-title {
      color: var(--el-text-color-primary);
      font-size: 16px;
      font-weight: 600;
      line-height: 1.35;
    }

    .ad-mobile-desc {
      display: block;
      color: var(--el-text-color-regular);
      font-size: 13px;
      line-height: 1.45;
    }
  }
}

@media (max-width: 480px) {
  .advertisement {
    :deep(.el-card__body) {
      padding: 12px;
    }

    .ad-mobile-card {
      padding: 10px;
    }

    .ad-mobile-image {
      width: 96px;
      height: 72px;
      flex-basis: 96px;
    }
  }
}
</style>
