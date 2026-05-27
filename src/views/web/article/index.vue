<template>
  <div class="article">
    <web-navbar :noScroll="true"/>
    <el-container class="main-content">
      <div class="container">
        <!-- 移动端弹出式目录，不占用正文布局空间 -->
        <input id="mobile-catalog-toggle" class="mobile-catalog-toggle" type="checkbox"/>
        <label class="mobile-catalog-button" for="mobile-catalog-toggle">目录</label>
        <label class="mobile-catalog-mask" for="mobile-catalog-toggle"></label>
        <div class="mobile-catalog-drawer">
          <div class="mobile-catalog-header">
            <span>目录</span>
            <label for="mobile-catalog-toggle">关闭</label>
          </div>
          <MdCatalog :editorId="mdID" :scrollElement="scrollElement" :offsetTop="80" :scrollElementOffsetTop="64"/>
        </div>

        <el-main>
          <div class="info">
            <el-row class="title">{{ articleInfo.title }}</el-row>
            <div class="time">
              <el-text>发布：{{ articleInfo.created_at }} 更新：{{ articleInfo.updated_at }}</el-text>
            </div>
            <el-row class="category">类别：{{ articleInfo.category }}</el-row>
            <el-row class="tags">标签：
              <el-tag v-for="item in articleInfo.tags" :key="item" effect="plain">{{ item }}</el-tag>
            </el-row>
            <div class="abstract">
              <el-text>{{ articleInfo.abstract }}</el-text>
            </div>
          </div>
          <MdPreview :id="mdID" :modelValue="articleInfo.content"/>
          <div class="comment" id="comment">
            <el-input v-model="content" :autosize="{ minRows: 4, maxRows: 8 }" type="textarea"
                      placeholder="喜欢这篇文章吗？在这里与大家分享您的想法！" maxlength="320"/>
            <el-text>tip:请登录后再进行反馈!</el-text>
            <div class="operation">
              <div class="comment-tool">
                <el-popover width="502" trigger="click">
                  <template #reference>
                    <el-avatar src="/emoji/xiaochun_emoji_01.png"/>
                  </template>
                  <template #default>
                    <el-image
                        v-for="number in numbers"
                        :src="'/emoji/xiaochun_emoji_'+number+'.png'"
                        @click="content=content+'![]('+'/emoji/xiaochun_emoji_'+number+'.png'+')'"
                    />
                  </template>
                </el-popover>
              </div>
              <div class="button-group">
                <el-button size="large" type="primary" @click="submitComment">发表</el-button>
                <el-button size="large" @click="content=''">取消</el-button>
              </div>
            </div>
          </div>
          <div class="comment-list">
            <el-row class="title">评论</el-row>
            <comment-item :comments="comments"/>
          </div>
        </el-main>
        <el-aside>
          <div class="aside-content">
            <div class="catalog">
              <el-row class="title">目录</el-row>
              <MdCatalog :editorId="mdID" :scrollElement="scrollElement" :offsetTop="100" :scrollElementOffsetTop="80"/>
            </div>

            <div class="status">
              <el-icon size="24">
                <component is="View"/>
              </el-icon>
              {{ articleInfo.views }}
              <el-icon size="24">
                <component is="ChatDotRound"/>
              </el-icon>
              {{ articleInfo.comments }}
              <el-icon size="24" @click="handelLike">
                <component v-if="!isLike" is="Star"/>
                <component v-else is="StarFilled"/>
              </el-icon>
              {{ articleInfo.likes }}
            </div>
            <el-anchor class="comment-link" :marker="false">
              <el-anchor-link href="#comment">点击此处跳转至评论</el-anchor-link>
            </el-anchor>
          </div>
        </el-aside>
      </div>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import {useRoute} from "vue-router";
import {type Article, articleInfoByID} from "@/api/article";
import router from "@/router";
import {computed, onMounted, ref, watch} from "vue";
import {MdPreview, MdCatalog} from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
import 'md-editor-v3/lib/preview.css';
import WebNavbar from "@/components/layout/WebNavbar.vue";
import CommentItem from "@/components/common/CommentItem.vue";
import {articleIsLike, articleLike, type ArticleLikeRequest} from "@/api/article";
import {type Comment, commentCreate, type CommentCreateRequest, commentInfoByArticleID} from "@/api/comment";
import {useLayoutStore} from "@/stores/layout";
import {useUserStore} from "@/stores/user";
import {updateShareMeta} from "@/utils/shareMeta";
import {setupWechatArticleShare} from "@/utils/wechatShare";

const mdID = "md-id"

const articleInfo = ref<Article>({
  created_at: '',
  updated_at: '',
  cover: '',
  title: '',
  keyword: '',
  category: '',
  tags: [],
  abstract: '',
  content: '',
  comments: 0,
  views: 0,
  likes: 0,
})

const scrollElement = document.documentElement

const route = useRoute()

const articleID = computed(() => route.params.id)

const getArticleInfo = async () => {
  const res = await articleInfoByID(articleID.value as string)
  if (res.code === 0) {
    articleInfo.value = res.data
    const shareTitle = res.data.title || "文章详情"
    const shareDescription = res.data.abstract || res.data.keyword || shareTitle
    updateShareMeta({
      title: shareTitle,
      description: shareDescription,
      image: res.data.cover,
      type: "article",
    })
    void setupWechatArticleShare({
      title: shareTitle,
      desc: shareDescription,
      link: window.location.href.split("#")[0],
      imgUrl: res.data.cover,
    })
  } else {
    await router.push({name: "404"})
  }
}

getArticleInfo()

const isLike = ref(false)

const getIsLikeInfo = async () => {
  const req: ArticleLikeRequest = {
    article_id: articleID.value as string
  }
  const res = await articleIsLike(req)
  if (res.code === 0) {
    isLike.value = res.data
  }
}

if (useUserStore().state.userInfo.role_id !== 0) {
  getIsLikeInfo()
}

const handelLike = async () => {
  const req: ArticleLikeRequest = {
    article_id: articleID.value as string
  }
  const res = await articleLike(req)
  if (res.code === 0) {
    ElMessage.success(res.msg)
    articleInfo.value.likes += isLike.value ? -1 : 1
    isLike.value = !isLike.value
  }
}

const content = ref('')

const numbers = ref(Array.from({length: 50}, (_, i) => (i + 1).toString().padStart(2, '0')));

const submitComment = async () => {
  const commentCreateRequest: CommentCreateRequest = {
    article_id: articleID.value as string,
    p_id: null,
    content: content.value,
  }
  const res = await commentCreate(commentCreateRequest)
  if (res.code === 0) {
    ElMessage.success(res.msg)
    content.value = ''
    layoutStore.state.shouldRefreshCommentList = true
  }
}

const comments = ref<Comment[]>([])

const getArticleCommentsInfo = async () => {
  comments.value = []
  const res = await commentInfoByArticleID(articleID.value as string)
  if (res.code === 0) {
    comments.value = res.data
  }
}

onMounted(() => {
  getArticleCommentsInfo()
})

const layoutStore = useLayoutStore()
watch(() => layoutStore.state.shouldRefreshCommentList, (newVal) => {
  if (newVal) {
    getArticleCommentsInfo()
    layoutStore.state.shouldRefreshCommentList = false
  }
})
</script>

<style scoped lang="scss">
.article {
  .main-content {
    margin-top: 70px;
    display: flex;
    justify-content: center;

    .container {
      display: flex;
      max-width: 1400px;
      width: 100%;

      .el-main {
        width: 70%;

        .info {
          border: 1px solid #DCDFE6;
          padding: 20px;

          .title {
            font-size: 24px;
            margin-bottom: 10px;
          }

          .time {
            margin-bottom: 10px;
          }

          .category {
            margin-bottom: 10px;
          }

          .tags {
            margin-bottom: 10px;
          }

          .abstract {
            margin-bottom: 10px;
          }
        }

        .comment {
          border-top: 1px solid #DCDFE6;
          padding-top: 20px;

          .operation {
            margin-top: 20px;
            margin-bottom: 20px;
            display: flex;

            .comment-tool {
              margin-right: auto;

              .el-avatar {
                background-color: unset;
              }
            }

            .button-group {
              margin-left: auto;
            }
          }
        }

        .comment-list {
          .title {
            font-size: 24px;
            margin-bottom: 10px;
          }
        }
      }

      .el-aside {
        width: 30%;
        padding-top: 20px;

        .aside-content {
          position: fixed;
          z-index: 1200;

          .catalog {
            width: 420px;
            height: 70vh;
            overflow: auto;
            padding: 20px;
            border: 1px solid #DCDFE6;

            .title {
              font-size: 24px;
              margin-bottom: 10px;
            }
          }

          .status {
            justify-content: center;
            display: flex;
            padding: 20px;
            border-left: 1px solid #DCDFE6;
            border-right: 1px solid #DCDFE6;

            .el-icon {
              margin-left: 20px;
              margin-right: 20px;
            }
          }

          .comment-link {
            border-left: 1px solid #DCDFE6;
            border-right: 1px solid #DCDFE6;
            border-bottom: 1px solid #DCDFE6;
          }
        }
      }
    }
  }
}

.mobile-catalog-toggle,
.mobile-catalog-button,
.mobile-catalog-mask,
.mobile-catalog-drawer {
  display: none;
}

@media (max-width: 768px) {
  .article {
    width: 100%;
    min-height: 100vh;
    overflow-x: hidden;
    background-color: #fff;

    /* 移动端铺满视口背景，去掉右侧露出的灰边 */
    &::before {
      content: "";
      position: fixed;
      inset: 0;
      z-index: -1;
      background-color: #fff;
    }

    .main-content {
      margin-top: 62px;
      padding: 14px 12px 24px;
      box-sizing: border-box;
      overflow-x: hidden;

      .container {
        display: block;
        width: 100%;
        max-width: 100%;
        overflow-x: hidden;

        .el-main {
          width: 100%;
          max-width: 100%;
          padding: 0;
          overflow-x: hidden;

          .info {
            padding: 16px;
            border-radius: 8px;
            background-color: #fff;

            .title {
              font-size: 22px;
              line-height: 1.35;
            }

            .time {
              line-height: 1.6;
            }

            .tags {
              display: flex;
              flex-wrap: wrap;
              gap: 6px;
              line-height: 1.8;
            }
          }

          :deep(.md-editor-preview-wrapper) {
            padding: 18px 0;
          }

          :deep(.md-editor-preview) {
            font-size: 15px;
            line-height: 1.8;
            word-break: break-word;
            overflow-x: hidden;
          }

          :deep(.md-editor-code) {
            position: relative;
            z-index: 0;
            width: 100%;
            max-width: 100%;
            margin-top: 12px;
            margin-bottom: 18px;
            box-sizing: border-box;
            overflow-x: auto;
          }

          :deep(pre),
          :deep(code) {
            max-width: 100%;
          }

          :deep(.md-editor-preview h1) {
            font-size: 26px;
            line-height: 1.35;
          }

          :deep(.md-editor-preview h2) {
            font-size: 22px;
            line-height: 1.4;
          }

          .comment {
            padding-top: 16px;

            .operation {
              gap: 12px;
              align-items: center;

              .button-group {
                display: flex;
                gap: 8px;

                .el-button {
                  margin-left: 0;
                }
              }
            }
          }
        }

        /* 手机端隐藏桌面侧栏目录，避免挤压正文 */
        .el-aside {
          display: none;
        }
      }
    }
  }

  .mobile-catalog-button {
    display: flex;
    position: fixed;
    right: 14px;
    bottom: 22px;
    z-index: 1200;
    width: 48px;
    height: 48px;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background-color: var(--el-color-primary);
    color: #fff;
    font-size: 14px;
  }

  .mobile-catalog-mask {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 1201;
    background-color: rgba(0, 0, 0, 0.18);
  }

  .mobile-catalog-drawer {
    position: fixed;
    top: 0;
    right: 0;
    z-index: 1202;
    display: block;
    width: min(82vw, 320px);
    height: 100vh;
    padding: 16px;
    box-sizing: border-box;
    background-color: #fff;
    transform: translateX(100%);
    transition: transform 0.22s ease;
    overflow-y: auto;
    isolation: isolate;
  }

  .mobile-catalog-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--el-border-color-lighter);

    span {
      color: var(--el-text-color-primary);
      font-size: 18px;
      font-weight: 600;
    }

    label {
      color: var(--el-color-primary);
      font-size: 14px;
    }
  }

  .mobile-catalog-toggle:not(:checked) ~ .mobile-catalog-mask {
    display: none;
  }

  .mobile-catalog-toggle:checked ~ .mobile-catalog-drawer {
    transform: translateX(0);
  }
}

@media (max-width: 480px) {
  .article {
    .main-content {
      padding: 12px 32px 22px;
    }
  }

  .mobile-catalog-drawer {
    width: min(86vw, 300px);
  }
}

.el-popover.el-popper {
  .el-image {
    height: 50px;
    width: 50px;
  }
}
</style>

<style lang="scss">
.article .md-editor,
.article .md-editor-preview-wrapper,
.article .md-editor-preview {
  position: relative;
  z-index: 0;
}

.article .md-editor-code,
.article .md-editor-code-block,
.article .md-editor-code-head,
.article .md-editor-code-content,
.article pre {
  position: relative;
  z-index: 0 !important;
}

.article .md-editor-code *,
.article .md-editor-code-block *,
.article pre * {
  z-index: 0 !important;
}

@media (max-width: 768px) {
  html,
  body,
  #app {
    width: 100%;
    min-width: 0;
    margin: 0 !important;
    padding: 0 !important;
    overflow-x: hidden;
    background-color: #fff;
  }

  .article {
    position: relative;
    width: 100vw;
    max-width: 100vw;
    min-height: 100vh;
    margin: 0 !important;
    padding: 0 !important;
    overflow-x: hidden;
    background-color: #fff;
  }

  .article .main-content,
  .article .container,
  .article .el-main {
    width: 100%;
    max-width: 100%;
    margin-right: 0 !important;
    box-sizing: border-box;
    overflow-x: hidden;
  }

  .article .md-editor,
  .article .md-editor-preview-wrapper,
  .article .md-editor-preview {
    max-width: 100%;
    overflow-x: hidden;
  }

  .article .md-editor-code,
  .article .md-editor-code-block,
  .article .md-editor-code-head,
  .article .md-editor-code-content,
  .article pre {
    position: relative;
    z-index: 0 !important;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }

  .article .md-editor-code *,
  .article .md-editor-code-block *,
  .article pre * {
    z-index: 0 !important;
  }

  .article .mobile-catalog-button {
    z-index: 1200 !important;
  }

  .article .mobile-catalog-mask {
    z-index: 1201 !important;
  }

  .article .mobile-catalog-drawer {
    z-index: 1202 !important;
  }
}
</style>
