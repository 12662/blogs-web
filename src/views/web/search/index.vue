<template>
  <div class="search">
    <web-navbar :noScroll="true"/>
    <el-container class="main-content">
      <div class="container">
        <el-main>
          <div class="search-form">
            <el-input v-model="articleSearchRequest.query" placeholder="请输入搜索内容" prefix-icon="Search"
                      maxlength="50"
                      @change="changeArticleSearchItem"/>
            <el-button type="primary" @click="changeArticleSearchItem">搜索</el-button>
          </div>

          <div class="filter-row category">
            <el-row class="filter-label" size="large">类别</el-row>
            <el-radio-group v-model="articleSearchRequest.category" @change="changeArticleSearchItem">
              <el-radio-button label="全部" value=""/>
              <template v-for="item in categoryArr">
                <el-radio-button :label="item" :value="item"/>
              </template>
            </el-radio-group>
          </div>

          <div class="filter-row tag">
            <el-row class="filter-label" size="large">标签</el-row>
            <el-radio-group v-model="articleSearchRequest.tag" @change="changeArticleSearchItem">
              <el-radio-button label="全部" value=""/>
              <template v-for="item in tagArr">
                <el-radio-button :label="item" :value="item"/>
              </template>
            </el-radio-group>
          </div>

          <div class="filter-row sort">
            <el-row class="filter-label" size="large">排序</el-row>
            <el-button class="sort-order" @click="handleSortClick();changeArticleSearchItem()">
              <el-icon :color="downColor">
                <component is="SortDown"></component>
              </el-icon>
              <el-icon :color="upColor">
                <component is="SortUp"></component>
              </el-icon>
            </el-button>
            <el-radio-group v-model="articleSearchRequest.sort" @change="changeArticleSearchItem">
              <template v-for="item in sortArr">
                <el-radio-button :label="item.label" :value="item.value">
                  <span>{{ item.label }}</span>
                  <!-- 移动端把升降序操作放进排序项内，默认项不显示 -->
                  <span
                      v-if="item.value!=='' && articleSearchRequest.sort===item.value"
                      :class="['mobile-sort-icons', articleSearchRequest.order]"
                      @click.stop="handleSortClick();changeArticleSearchItem()"
                  >
                    <i></i>
                    <i></i>
                  </span>
                </el-radio-button>
              </template>
            </el-radio-group>
          </div>

          <el-table class="article-table" :data="articleTableData" :show-header="false" :row-style="{height: '150px'}">
            <el-table-column label="cover" width="200">
              <template #default="scope:{ row: any, column: any, $index: number }">
                <el-image class="cover-image" :src="scope.row._source.cover" alt=""/>
              </template>
            </el-table-column>
            <el-table-column label="description">
              <template #default="scope:{ row: Hit<Article>, column: any, $index: number }">
                <div class="description" @click="handleArticleJumps(scope.row._id)">
                  <el-row class="title">{{ scope.row._source.title }}</el-row>
                  <el-text class="abstract" size="large">{{ scope.row._source.abstract }}</el-text>
                  <el-text class="footer">
                    <div class="tags">
                      <el-tag v-for="item in scope.row._source.tags">{{ item }}</el-tag>
                    </div>
                    <div class="status">
                      发布时间：{{ scope.row._source.created_at }}
                      <el-icon>
                        <component is="View"/>
                      </el-icon>
                      {{ scope.row._source.views }}
                      <el-icon>
                        <component is="ChatDotRound"/>
                      </el-icon>
                      {{ scope.row._source.comments }}
                      <el-icon>
                        <component is="Star"/>
                      </el-icon>
                      {{ scope.row._source.likes }}
                    </div>
                  </el-text>
                </div>
              </template>
            </el-table-column>
          </el-table>

          <!-- 移动端与首页文章列表保持一致的卡片流 -->
          <div class="article-mobile-list">
            <div class="article-mobile-card" v-for="item in articleTableData" :key="item._id" @click="handleArticleJumps(item._id)">
              <el-image class="mobile-cover" :src="item._source.cover" fit="cover" alt=""/>
              <div class="mobile-content">
                <div class="mobile-title">{{ item._source.title }}</div>
                <el-text class="mobile-abstract" truncated>{{ item._source.abstract }}</el-text>
                <div class="mobile-tags">
                  <el-tag v-for="tag in item._source.tags" :key="tag" size="small">{{ tag }}</el-tag>
                </div>
                <div class="mobile-time">{{ item._source.created_at }}</div>
                <div class="mobile-status">
                  <span>
                    <el-icon><component is="View"/></el-icon>{{ item._source.views }}
                  </span>
                  <span>
                    <el-icon><component is="ChatDotRound"/></el-icon>{{ item._source.comments }}
                  </span>
                  <span>
                    <el-icon><component is="Star"/></el-icon>{{ item._source.likes }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <el-pagination
              :current-page="page"
              :page-size="page_size"
              :page-sizes="[10, 30, 50, 100]"
              :total="total"
              layout="total, sizes, prev, pager, next, jumper"
              @current-change="handleCurrentChange"
              @size-change="handleSizeChange"
          />
        </el-main>
      </div>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import WebNavbar from "@/components/layout/WebNavbar.vue";
import type {Hit} from "@/api/common";
import {type Article, articleCategory, articleSearch, type ArticleSearchRequest, articleTags} from "@/api/article";
import {computed, nextTick, onMounted, reactive, ref, watch} from "vue";
import {useRoute, useRouter} from "vue-router";

const articleSearchRequest = reactive<ArticleSearchRequest>({
  query: "",
  category: "",
  tag: "",
  sort: "",
  order: "desc",
  page: 1,
  page_size: 10,
})

const route = useRoute()
const router = useRouter()

const categoryArr = ref<string[]>([])
const tagArr = ref<string[]>([])
const sortArr = [
  {label: "默认", value: ""},
  {label: "时间", value: "time"},
  {label: "评论", value: "comment"},
  {label: "浏览", value: "view"},
  {label: "点赞", value: "like"},
]

const downColor = computed(() => {
  return articleSearchRequest.order === "desc" ? "blue" : "gray"
})
const upColor = computed(() => {
  return articleSearchRequest.order === "desc" ? "gray" : "blue"
})

const handleSortClick = () => {
  articleSearchRequest.order = articleSearchRequest.order === "desc" ? "asc" : "desc"
}

const getArticleCategory = async () => {
  const res = await articleCategory()
  if (res.code === 0) {
    res.data.forEach((item) => {
      categoryArr.value.push(item.category)
    })
  }
}

getArticleCategory()

const getArticleTags = async () => {
  const res = await articleTags()
  if (res.code === 0) {
    res.data.forEach((item) => {
      tagArr.value.push(item.tag)
    })
  }
}

getArticleTags()

const page = ref(1)
const page_size = ref(10)
const total = ref(0)
const articleTableData = ref<Hit<Article>[]>()

onMounted(() => {
  articleSearchRequest.query = route.query.query as string || ""
  articleSearchRequest.category = route.query.category as string || ""
  articleSearchRequest.tag = route.query.tag as string || ""
  articleSearchRequest.sort = route.query.sort as string || ""
  articleSearchRequest.order = route.query.order as string || "desc"
  page.value = Number(route.query.page) || 1
  page_size.value = Number(route.query.page_size) || 10
})


const getArticleSearchTableData = async () => {
  articleSearchRequest.page = page.value;
  articleSearchRequest.page_size = page_size.value;

  const table = await articleSearch(articleSearchRequest)

  if (table.code === 0) {
    articleTableData.value = table.data.list;
    total.value = table.data.total;
  }

  await router.push({
    path: router.currentRoute.value.path,
    query: {
      query: articleSearchRequest.query,
      category: articleSearchRequest.category,
      tag: articleSearchRequest.tag,
      sort: articleSearchRequest.sort,
      order: articleSearchRequest.order,
      page: articleSearchRequest.page,
      page_size: articleSearchRequest.page_size,
    }
  })
}

watch(() => route.query, (newQuery) => {
  articleSearchRequest.query = newQuery.query as string || ""
  articleSearchRequest.category = newQuery.category as string || ""
  articleSearchRequest.tag = newQuery.tag as string || ""
  articleSearchRequest.sort = newQuery.sort as string || ""
  articleSearchRequest.order = newQuery.order as string || "desc"
  articleSearchRequest.page = Number(newQuery.page) || 1
  articleSearchRequest.page_size = Number(newQuery.page_size) || 10
}, {immediate: true})

nextTick(() => {
  getArticleSearchTableData()
})

const changeArticleSearchItem = () => {
  getArticleSearchTableData()
}

const handleArticleJumps = (id: string) => {
  window.open("/article/" + id)
}

const handleSizeChange = (val: number) => {
  page_size.value = val
  getArticleSearchTableData()
}

const handleCurrentChange = (val: number) => {
  page.value = val
  getArticleSearchTableData()
}

</script>

<style scoped lang="scss">
.search {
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

      .search-form {
        display: flex;
        gap: 12px;
        margin-bottom: 16px;

        .el-input {
          margin-left: auto;
          width: 320px;
        }
      }

      .filter-row {
        display: flex;
        align-items: flex-start;
        gap: 14px;
        margin: 12px 10px;

        .filter-label {
          flex: 0 0 44px;
          line-height: 32px;
          font-weight: 600;
        }

        .el-radio-group {
          flex: 1;
          max-width: 1276px;
          row-gap: 8px;
        }
      }

      .sort {
        .sort-order {
          width: 32px;
          padding: unset;
          border: none;
          background-color: transparent;
        }
      }

      .mobile-sort-icons {
        display: none;
      }

      .article-table {
        .cover-image {
          width: 160px;
          height: 100px;
          border-radius: 6px;
        }

        .description {
          height: 120px;
          display: flex;
          flex-direction: column;
          cursor: pointer;

          .title {
            font-size: 24px;
            margin-bottom: 10px;
          }

          .abstract {
            margin-right: auto;
            line-height: 1.6;
          }

          .footer {
            margin-top: auto;
            display: flex;
            width: 100%;

            .tags {
              margin-right: auto;

              .el-tag {
                margin-right: 10px;
              }
            }

            .status {
              margin-left: auto;
              white-space: nowrap;
            }
          }
        }
      }

      .article-mobile-list {
        display: none;
      }

      .el-pagination {
        margin-top: 10px;
        display: flex;
        justify-content: center;
      }
    }
  }
}

@media (max-width: 768px) {
  .search {
    .main-content {
      margin-top: 62px;
      padding: 16px 12px 24px;

      .container {
        display: block;

        .el-main {
          padding: 0;
        }

        .search-form {
          gap: 8px;
          margin-bottom: 14px;

          .el-input {
            width: auto;
            flex: 1;
            margin-left: 0;
          }

          .el-button {
            flex: 0 0 64px;
            padding: 8px 10px;
          }
        }

        .filter-row {
          gap: 8px;
          margin: 10px 0;

          .filter-label {
            flex: 0 0 38px;
            font-size: 14px;
            line-height: 30px;
          }

          .el-radio-group {
            display: flex;
            flex: 1;
            flex-wrap: wrap;
            gap: 8px;
            max-width: calc(100% - 46px);
          }

          :deep(.el-radio-button__inner) {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            border-radius: 6px;
            border-left: var(--el-border);
            padding: 7px 12px;
            font-size: 13px;
          }
        }

        .sort {
          .sort-order {
            display: none;
          }
        }

        .mobile-sort-icons {
          display: inline-flex;
          width: 10px;
          height: 14px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;

          i {
            display: block;
            width: 5px;
            height: 5px;
            border-right: 1.5px solid currentColor;
            border-bottom: 1.5px solid currentColor;
            opacity: 0.35;
          }

          i:first-child {
            transform: rotate(225deg);
          }

          i:last-child {
            transform: rotate(45deg);
          }

          &.asc i:first-child,
          &.desc i:last-child {
            opacity: 1;
          }
        }

        .article-table {
          display: none;
        }

        .article-mobile-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 16px;
        }

        .article-mobile-card {
          display: flex;
          gap: 12px;
          padding: 12px;
          border: 1px solid var(--el-border-color-lighter);
          border-radius: 8px;
          background-color: #fff;
          cursor: pointer;
        }

        .mobile-cover {
          width: 112px;
          height: 84px;
          flex: 0 0 112px;
          border-radius: 6px;
          overflow: hidden;
        }

        .mobile-content {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 6px;
          text-align: left;
        }

        .mobile-title {
          color: var(--el-text-color-primary);
          font-size: 16px;
          font-weight: 600;
          line-height: 1.35;
          display: -webkit-box;
          overflow: hidden;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .mobile-abstract {
          display: block;
          width: 100%;
          text-align: left;
          font-size: 13px;
          line-height: 1.4;
        }

        .mobile-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .mobile-status {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-start;
          gap: 8px;
          color: var(--el-text-color-secondary);
          font-size: 12px;
          line-height: 1.4;

          span {
            display: inline-flex;
            align-items: center;
            gap: 2px;
          }
        }

        .mobile-time {
          color: var(--el-text-color-secondary);
          font-size: 12px;
          line-height: 1.4;
          text-align: left;
        }

        .el-pagination {
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 16px;

          :deep(.el-pagination__sizes),
          :deep(.el-pagination__jump) {
            margin-left: 0;
          }

          :deep(.el-pagination__jump) {
            display: none;
          }
        }
      }
    }
  }
}

@media (max-width: 480px) {
  .search {
    .main-content {
      padding: 14px 10px 22px;

      .container {
        .article-mobile-card {
          padding: 10px;
        }

        .mobile-cover {
          width: 96px;
          height: 72px;
          flex-basis: 96px;
        }

        .mobile-title {
          font-size: 15px;
        }

        .mobile-tags {
          display: none;
        }
      }
    }
  }
}
</style>
