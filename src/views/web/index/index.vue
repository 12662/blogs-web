<template>
  <div class="index">
    <web-navbar />
    <carousel />

    <el-container class="main-content">
      <!-- 使用 Element Plus 栅格：PC 双列，移动端单列 -->
      <el-row class="container" :gutter="0">
        <el-col :xs="24" :sm="24" :md="17" :lg="17" :xl="17">
          <el-main>
            <advertisement />
            <daily-news />
            <article-list />
          </el-main>
        </el-col>

        <el-col :xs="24" :sm="24" :md="7" :lg="7" :xl="7">
          <el-aside>
            <calendar />
            <profile-card />
            <tag-cloud />
            <recent-comments />
            <feedback />
          </el-aside>
        </el-col>
      </el-row>
    </el-container>
  </div>
</template>


<script setup lang="ts">
import Carousel from "@/components/layout/Carousel.vue";
import WebNavbar from "@/components/layout/WebNavbar.vue";
import Advertisement from "@/components/pages/Advertisement.vue";
import DailyNews from "@/components/pages/DailyNews.vue";
import ArticleList from "@/components/pages/ArticleList.vue";
import Calendar from "@/components/pages/Calendar.vue";
import ProfileCard from "@/components/pages/ProfileCard.vue";
import TagCloud from "@/components/pages/TagCloud.vue";
import RecentComments from "@/components/pages/RecentComments.vue";
import Feedback from "@/components/pages/Feedback.vue";
</script>

<style scoped lang="scss">
.index {
  width: 100%;

  .main-content {
    display: flex;
    justify-content: center;
    width: 100%;
    padding: 24px 20px 32px;
    box-sizing: border-box;

    .container {
      max-width: 1400px;
      width: 100%;
      margin: 0 auto;
    }

    .el-main {
      width: 100%;
      padding: 20px;
      overflow: visible;
    }

    .el-aside {
      width: 100%;
      padding: 20px;
      overflow: visible;
    }
  }
}

/* 平板及以下：整体间距收紧，保持单列阅读体验 */
@media (max-width: 768px) {
  .index {
    .main-content {
      padding: 14px 10px 24px;

      .container {
        width: 100%;
      }

      .el-main,
      .el-aside {
        width: 100%;
        padding: 0;
      }

      /* 移动端侧栏内容下移，避免和文章列表挤在一起 */
      .el-aside {
        margin-top: 14px;
      }

      /* 统一压缩卡片标题字号与间距，不改子组件业务结构 */
      :deep(.el-card) {
        margin-bottom: 14px;
        border-radius: 8px;
      }

      :deep(.el-card__body) {
        padding: 14px;
      }

      :deep(.title) {
        font-size: 18px;
        margin-bottom: 12px;
      }
    }
  }
}

/* 手机端：进一步节省横向空间 */
@media (max-width: 480px) {
  .index {
    .main-content {
      padding: 10px 8px 20px;

      :deep(.el-card__body) {
        padding: 12px;
      }

      :deep(.title) {
        font-size: 17px;
        line-height: 1.35;
      }

      /* 防止表单、按钮组、标签组在窄屏溢出 */
      :deep(.el-input),
      :deep(.el-select),
      :deep(.el-button),
      :deep(.el-radio-group) {
        max-width: 100%;
      }

      :deep(.el-radio-group) {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      :deep(.el-pagination) {
        flex-wrap: wrap;
        gap: 6px;
      }
    }
  }
}
</style>
