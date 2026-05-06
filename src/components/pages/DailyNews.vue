<template>
  <el-card class="daily-news">
    <el-row class="title">每日新闻</el-row>
    <el-tabs model-value="baidu" @tab-click="handleNewsTabClick">
      <!-- 模板层调整顺序：知乎放到最后，不改接口与状态逻辑 -->
      <el-tab-pane v-for="item in [...newsTypeList.filter(news => news.name !== 'zhihu'), ...newsTypeList.filter(news => news.name === 'zhihu')]" :name="item.name">
        <template #label>
          <el-image :src="item.src" alt=""></el-image>
          <el-row>{{ item.label }}</el-row>
        </template>
        <el-table
            :data="newsTableData"
            :row-style="{height: '64px'}"
        >
          <el-table-column prop="index" label="序号" width="60"/>
          <el-table-column label="标题">
            <template #default="scope:{ row: any, column: any, $index: number }">
              <el-text @click="handleNewsTableClick(scope.row)">
                {{ scope.row.title }}
              </el-text>
            </template>
          </el-table-column>
          <el-table-column label="热度" width="92" align="right">
            <template #default="scope:{ row: any, column: any, $index: number }">
              <!-- 热度数字简化为“万”单位 -->
              <el-text class="popularity">
                {{ scope.row.popularity >= 10000 ? `${(scope.row.popularity / 10000).toFixed(1).replace('.0', '')}万` : scope.row.popularity }}
              </el-text>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
    <el-text class="tip">以上仅显示前七条数据，详细数据请跳转
      <el-link href="/news">新闻</el-link>
    </el-text>
  </el-card>
</template>

<script setup lang="ts">
import {ref} from "vue";
import {type HotItem, websiteNews, type WebsiteNewsRequest} from "@/api/website";
import type {TabsPaneContext} from "element-plus";

const newsTableData = ref<HotItem[]>()

interface newsTypeItem {
  name: string;
  label: string;
  src: string;
}

const newsTypeList: newsTypeItem[] = [
  {
    name: "baidu",
    label: "百度热搜",
    src: "/image/baidu.png"
  },
  {
    name: "zhihu",
    label: "知乎热榜",
    src: "/image/zhihu.png"
  },
  {
    name: "kuaishou",
    label: "快手热榜",
    src: "/image/kuaishou.png"
  },
  {
    name: "toutiao",
    label: "头条热榜",
    src: "/image/toutiao.png"
  }
]

const handleNewsTabClick = (tab: TabsPaneContext, _: Event) => {
  getNewsTableData(tab.paneName as string)
}

let newsMap = new Map<string, HotItem[]>

const getNewsTableData = async (source: string) => {
  if (!newsMap.has(source)) {
    const newsRequest: WebsiteNewsRequest = {
      source: source
    }
    const res = await websiteNews(newsRequest)
    if (res.code === 0) {
      newsMap.set(source, res.data.hot_list.slice(0, 7))
    }
  }
  newsTableData.value = newsMap.get(source)
}

getNewsTableData("baidu")

const handleNewsTableClick = (item: HotItem) => {
  window.open(item.url)
}
</script>

<style scoped lang="scss">
.daily-news {
  margin-bottom: 20px;

  .title {
    font-size: 24px;
    margin-bottom: 20px;
  }

  .el-tabs {
    :deep(.el-tabs__nav-wrap::after) {
      height: 1px;
    }

    :deep(.el-tabs__item) {
      padding: 0 18px;
    }

    .el-row {
      margin-left: 5px;
    }
  }

  .tip {
    display: flex;
    margin-top: 20px;

    .el-link {
      text-align: center;
    }
  }
}

@media (max-width: 768px) {
  .daily-news {
    .title {
      font-size: 18px;
      margin-bottom: 12px;
    }

    .el-tabs {
      :deep(.el-tabs__nav-scroll) {
        overflow-x: auto;
        scrollbar-width: none;
      }

      :deep(.el-tabs__nav-scroll::-webkit-scrollbar) {
        display: none;
      }

      :deep(.el-tabs__item) {
        height: 38px;
        padding: 0 12px;
        font-size: 13px;
      }

      :deep(.el-tabs__item .el-image) {
        display: none;
      }

      .el-row {
        margin-left: 0;
      }
    }

    :deep(.el-table) {
      font-size: 13px;
    }

    :deep(.el-table .cell) {
      padding: 0 8px;
      line-height: 1.5;
    }

    .tip {
      display: block;
      margin-top: 12px;
      font-size: 13px;
      line-height: 1.6;
    }
  }
}
</style>
