<template>
  <div class="news">
    <web-navbar :noScroll="true"/>
    <el-container class="main-content">
      <div class="container">
        <el-main>
          <el-tabs model-value="baidu" @tab-click="handleNewsTabClick">
            <!-- 与首页每日新闻一致：知乎放到最后 -->
            <el-tab-pane v-for="item in [...newsTypeList.filter(news => news.name !== 'zhihu'), ...newsTypeList.filter(news => news.name === 'zhihu')]" :name="item.name">
              <template #label>
                <el-image :src="item.src" alt=""></el-image>
                <el-row>{{ item.label }}</el-row>
              </template>
              <el-table
                  class="news-table"
                  :data="newsTableData"
                  :show-header="false"
                  :row-style="{height: '150px'}"
              >
                <el-table-column label="序号" prop="index" width="60"/>
                <el-table-column label="图片" width="240">
                  <template #default="scope:{ row: any, column: any, $index: number }">
                    <el-image style="width: 180px; height: 100px" :src="scope.row.image" alt="" fit="cover"/>
                  </template>
                </el-table-column>
                <el-table-column label="内容">
                  <template #default="scope:{ row: any, column: any, $index: number }">
                    <div class="content" @click="handleNewsTableClick(scope.row)">
                      <el-row class="title">{{ scope.row.title }}</el-row>
                      <el-text class="description" size="large" line-clamp="4">{{ scope.row.description }}</el-text>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="热度" width="100" align="right">
                  <template #default="scope:{ row: any, column: any, $index: number }">
                    <el-text class="popularity">
                      {{ scope.row.popularity >= 10000 ? `${(scope.row.popularity / 10000).toFixed(1).replace('.0', '')}万` : scope.row.popularity }}
                    </el-text>
                  </template>
                </el-table-column>
              </el-table>

              <!-- 移动端新闻卡片，避免表格列宽挤压 -->
              <div class="news-mobile-list">
                <div class="news-mobile-card" v-for="news in newsTableData" :key="news.index" @click="handleNewsTableClick(news)">
                  <div class="mobile-rank">{{ news.index }}</div>
                  <el-image v-if="news.image" class="mobile-news-image" :src="news.image" fit="cover" alt=""/>
                  <div class="mobile-news-content">
                    <div class="mobile-news-title">{{ news.title }}</div>
                    <el-text class="mobile-news-description" line-clamp="2">{{ news.description }}</el-text>
                    <div class="mobile-news-meta">
                      热度 {{ Number(news.popularity) >= 10000 ? `${(Number(news.popularity) / 10000).toFixed(1).replace('.0', '')}万` : news.popularity }}
                    </div>
                  </div>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-main>
      </div>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import WebNavbar from "@/components/layout/WebNavbar.vue";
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
      newsMap.set(source, res.data.hot_list)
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
.news {
  .main-content {
    margin-top: 70px;
    display: flex;
    justify-content: center;
    padding: 0 20px 32px;
    box-sizing: border-box;

    .container {
      display: flex;
      max-width: 1400px;
      width: 100%;

      .el-main {
        width: 100%;
      }

      .el-tabs {
        width: 100%;

        :deep(.el-tabs__nav-wrap::after) {
          height: 1px;
        }

        :deep(.el-tabs__item) {
          padding: 0 18px;
        }

        .el-tab-pane {
          .el-table {
            .content {
              cursor: pointer;

              .title {
                font-size: 24px;
                margin-bottom: 10px;
              }

              .description {
                line-height: 1.6;
              }
            }

            :deep(.el-image) {
              border-radius: 6px;
            }
          }
        }
      }

      .news-mobile-list {
        display: none;
      }
    }
  }
}

@media (max-width: 768px) {
  .news {
    .main-content {
      margin-top: 62px;
      padding: 16px 12px 24px;

      .container {
        display: block;

        .el-main {
          padding: 0;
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

          :deep(.el-tabs__item .el-row) {
            margin-left: 0;
          }
        }

        .news-table {
          display: none;
        }

        .news-mobile-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 14px;
        }

        .news-mobile-card {
          display: grid;
          grid-template-columns: 28px 96px minmax(0, 1fr);
          gap: 10px;
          align-items: center;
          padding: 12px;
          border: 1px solid var(--el-border-color-lighter);
          border-radius: 8px;
          background-color: #fff;
          cursor: pointer;
        }

        .mobile-rank {
          color: var(--el-text-color-secondary);
          font-size: 13px;
          text-align: center;
        }

        .mobile-news-image {
          width: 96px;
          height: 64px;
          border-radius: 6px;
          overflow: hidden;
        }

        .mobile-news-content {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 6px;
          text-align: left;
        }

        .mobile-news-title {
          color: var(--el-text-color-primary);
          font-size: 15px;
          font-weight: 600;
          line-height: 1.35;
          display: -webkit-box;
          overflow: hidden;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .mobile-news-description {
          font-size: 13px;
          line-height: 1.45;
        }

        .mobile-news-meta {
          color: var(--el-text-color-secondary);
          font-size: 12px;
        }
      }
    }
  }
}

@media (max-width: 480px) {
  .news {
    .main-content {
      padding: 14px 10px 22px;

      .container {
        .news-mobile-card {
          grid-template-columns: 24px 82px minmax(0, 1fr);
          padding: 10px;
        }

        .mobile-news-image {
          width: 82px;
          height: 58px;
        }
      }
    }
  }
}
</style>
