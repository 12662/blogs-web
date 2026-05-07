<template>
  <div class="logo" @click="goIndex">
    <el-image
        :src="websiteStore.state.websiteInfo.logo===''?'/image/logo.png':websiteStore.state.websiteInfo.logo"
        alt=""/>
    <div class="brand-info">
      <div>{{ websiteStore.state.websiteInfo.slogan }}</div>
      <div>{{ websiteStore.state.websiteInfo.slogan_en }}</div>
    </div>
  </div>
</template>


<script setup lang="ts">
import {useWebsiteStore} from "@/stores/website";
import router from "@/router";

const websiteStore = useWebsiteStore()

const goIndex = () => {
  router.push({name: "index"})
}
</script>

<style scoped lang="scss">
.dashboard {
  .logo {
    display: flex;
    padding: 10px;
    cursor: pointer;

    .el-image {
      height: 60px;
      width: 60px;
    }

    .brand-info {
      margin-top: 5px;
      margin-left: 20px;

      > div:nth-child(1) {
        font-size: 24px;
      }

      > div:nth-child(2) {
        font-size: 13px;
      }
    }
  }


  .collapsed {
    .logo {
      .el-image {
        height: 44px;
        width: 44px;
      }

      .brand-info {
        display: none;
      }
    }
  }
}


.web-navbar .logo {
  display: flex;
  align-items: center;
  overflow: hidden;
  cursor: pointer;

  .el-image {
    width: 60px;
    height: 60px;
    padding: 5px;
    flex: 0 0 auto;
    box-sizing: border-box;
    overflow: hidden;
  }

  :deep(.el-image__inner) {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .brand-info {
    margin-top: 5px;

    > div:nth-child(1) {
      font-size: 22px;

    }

    > div:nth-child(2) {
      font-size: 12px;
    }
  }
}

@media (max-width: 768px) {
  .web-navbar .logo {
    width: 44px;
    height: 44px;
    padding: 0;

    /* 移动端顶部仅展示网站图标，避免博客标题挤占导航空间 */
    .brand-info {
      display: none;
    }

    .el-image {
      width: 44px;
      height: 44px;
      padding: 4px;
    }
  }
}
</style>
