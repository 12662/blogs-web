<template>
  <el-card class="advertisement">
    <el-row class="title">独家推广</el-row>
    <el-carousel class="ad-carousel" :interval="5000" type="card" height="320px">
      <el-carousel-item v-for="advertisement in advertisementList" :key="advertisement">
        <el-image :src=advertisement.ad_image alt="" @click=handleAdverisementClick(advertisement)></el-image>
        <el-row>{{ advertisement.title }}</el-row>
        <el-text>{{ advertisement.content }}</el-text>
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
    font-size: 24px;
    margin-bottom: 20px;
  }

  .el-carousel__item {
    background-color: white;

    .el-image {
      height: 240px;
      width: 100%;
    }
  }

  .ad-mobile-list {
    display: none;
  }
}

@media (max-width: 768px) {
  .advertisement {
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
