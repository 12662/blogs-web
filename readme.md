# Web 项目说明文档

## 1. 项目定位

当前目录 `D:\a\boke\web` 是一个基于 Vue 3 + Vite + TypeScript 的 Web 前端项目。它负责博客站点的前台展示、用户登录注册、文章阅读与评论、AI 对话入口，以及后台管理控制台。

需要注意的是，这个仓库本身不是后端服务源码。项目里的“后端模块”主要体现在 `src/api` 目录中：这些文件按业务模块封装了对后端接口的请求。前端开发时，需要另外启动真正的后端服务，并通过 `.env` 和 `vite.config.ts` 里的代理配置连接后端。

这个项目可以理解为一个“个人博客前后台一体的 Web 管理端”：

- 前台：文章列表、文章详情、搜索、热点新闻、友链、关于、AI 页面。
- 用户能力：登录、注册、找回密码、验证码、QQ 登录、个人中心。
- 后台控制台：文章管理、评论管理、图片管理、用户管理、广告管理、友链管理、反馈管理、系统配置、AI 模型配置。
- 通用能力：接口请求封装、权限路由、全局状态管理、SEO/分享 meta 更新、微信分享配置。

## 2. 技术栈

| 类型 | 使用内容 | 说明 |
| --- | --- | --- |
| 构建工具 | Vite 5 | 本地开发、构建、预览 |
| 前端框架 | Vue 3 | 组件化页面开发 |
| 语言 | TypeScript | API 类型、组件逻辑类型约束 |
| 路由 | Vue Router 4 | 前台、后台、权限页面路由 |
| 状态管理 | Pinia | 用户状态、布局状态、网站信息、后台标签页 |
| UI 组件 | Element Plus | 表单、表格、弹窗、菜单、上传等后台 UI |
| HTTP 请求 | Axios | 普通接口请求封装 |
| 流式请求 | Fetch + SSE | AI 对话流式输出 |
| Markdown | md-editor-v3 | 文章发布、文章预览、目录渲染 |
| 图表 | ECharts | 后台首页用户活跃图表 |
| 样式 | SCSS/Sass | 页面样式和移动端适配 |
| 自动导入 | unplugin-auto-import / unplugin-vue-components | Element Plus 组件与 API 自动引入 |

## 3. 目录结构

```text
web
├─ public
│  ├─ image                 # 网站 logo、头像、轮播图、第三方平台图标、404 图等静态图片
│  └─ emoji                 # 评论区可插入的表情图片
├─ src
│  ├─ api                   # 后端接口封装，按业务模块拆分
│  ├─ assets                # 全局基础样式
│  ├─ components            # 可复用组件
│  │  ├─ common             # 通用交互组件，如登录弹层、评论项、AI 面板
│  │  ├─ forms              # 表单组件，如登录、注册、文章、广告、友链、配置表单
│  │  ├─ layout             # 布局组件，如前台导航、后台菜单、面包屑、页脚
│  │  ├─ pages              # 前台页面区块组件，如文章列表、日历、热点新闻
│  │  └─ widgets            # 小组件，如用户卡片、Logo、用户活跃图
│  ├─ router                # Vue Router 路由与权限守卫
│  ├─ stores                # Pinia 全局状态
│  ├─ utils                 # 请求以外的工具方法，如分享 meta、微信分享
│  └─ views                 # 页面级组件，分为前台、后台、登录、错误页
├─ .env                     # Vite 环境变量
├─ vite.config.ts           # Vite 插件、别名、开发代理配置
├─ package.json             # 依赖与 npm scripts
├─ package-lock.json        # npm 锁文件
├─ pnpm-lock.yaml           # pnpm 锁文件
└─ dist                     # 构建产物目录
```

## 4. 初始化与启动

### 4.1 环境要求

建议使用：

- Node.js 20 或更高版本。
- npm 或 pnpm 二选一。

当前项目同时存在 `package-lock.json` 和 `pnpm-lock.yaml`。实际开发时建议团队统一一种包管理器，避免一会儿用 npm、一会儿用 pnpm 导致锁文件不一致。

### 4.2 安装依赖

使用 npm：

```bash
npm install
```

或使用 pnpm：

```bash
pnpm install
```

### 4.3 配置环境变量

当前 `.env` 内容如下：

```env
VITE_SERVER_URL = http://127.0.0.1:8080
# VITE_SERVER_URL = https://9ztq.cn
VITE_BASE_API = /api
VITE_SITE_URL = https://9ztq.cn
```

变量说明：

| 变量 | 作用 |
| --- | --- |
| `VITE_SERVER_URL` | 开发环境代理到的后端服务地址，默认是 `http://127.0.0.1:8080` |
| `VITE_BASE_API` | 前端请求接口的基础路径，Axios 会以 `/api` 作为 baseURL |
| `VITE_SITE_URL` | 站点公网地址，用于 SEO meta、文章分享、微信分享链接拼接 |

本地开发时，需要先启动后端服务，并确保后端监听地址和 `VITE_SERVER_URL` 保持一致。

### 4.4 启动开发服务

```bash
npm run dev
```

或：

```bash
pnpm dev
```

`vite.config.ts` 里配置了：

```ts
server: {
  host: "0.0.0.0",
  port: 80
}
```

所以默认访问地址通常是：

```text
http://localhost/
http://127.0.0.1/
```

如果 80 端口被占用，或本机没有权限监听 80 端口，可以临时换端口：

```bash
npm run dev -- --port 5173
```

然后访问：

```text
http://localhost:5173/
```

### 4.5 类型检查与构建

类型检查：

```bash
npm run type-check
```

只执行构建：

```bash
npm run build-only
```

完整构建：

```bash
npm run build
```

构建成功后会生成 `dist` 目录。

### 4.6 本地预览构建产物

```bash
npm run preview
```

预览命令只用于查看已经构建好的前端产物，不等同于后端服务。涉及 `/api` 和 `/uploads` 的请求，线上或预览环境仍然需要正确配置反向代理。

## 5. 项目启动流程

项目入口是 `src/main.ts`，整体启动流程如下：

1. 创建 Vue 应用实例。
2. 引入全局样式 `src/assets/base.css`。
3. 批量注册 Element Plus 图标。
4. 挂载 Pinia 状态管理。
5. 挂载 Vue Router。
6. 挂载到 `#app`。

`src/App.vue` 是应用外壳：

- 使用 Element Plus 中文语言包。
- 渲染当前路由页面。
- 在非独立 AI 页面时显示右下角 `AIChatWidget`。
- 监听网站信息和路由变化，更新页面 SEO 和分享 meta 信息。

## 6. 路由与页面模块

路由集中在 `src/router/index.ts`。项目页面分为前台、登录页、文章详情、后台控制台和错误页。

### 6.1 前台路由

| 路径 | 页面 | 说明 |
| --- | --- | --- |
| `/` | `views/web/index/index.vue` | 网站首页，通常展示导航、轮播、文章列表、侧边信息等 |
| `/search` | `views/web/search/index.vue` | 文章搜索页，支持分类、标签、关键词检索 |
| `/news` | `views/web/news/index.vue` | 热点新闻页，展示不同平台热榜 |
| `/ai` | `views/web/ai/index.vue` | 独立 AI 对话页面 |
| `/friend-link` | `views/web/friend-link/index.vue` | 友链展示页 |
| `/about` | `views/web/about/index.vue` | 关于页面 |
| `/article/:id` | `views/web/article/index.vue` | 文章详情页，支持 Markdown 预览、目录、点赞、评论、微信分享 |

前台布局外壳是 `views/web/index.vue`，它负责渲染子路由和页脚。

### 6.2 登录页

| 路径 | 页面 | 说明 |
| --- | --- | --- |
| `/login` | `views/login/index.vue` | 登录页入口 |

实际登录、注册、找回密码等交互主要在 `components/forms` 和 `components/common/AuthPopover.vue` 中完成。

### 6.3 后台控制台路由

后台入口是：

```text
/dashboard
```

`/dashboard` 需要登录，路由 meta 中配置了 `requiresAuth: true`。部分管理模块还需要管理员权限，配置了 `requiresAdmin: true`。

| 模块 | 路径 | 说明 |
| --- | --- | --- |
| 后台首页 | `/dashboard/` | 展示用户天气、用户活跃图等统计信息 |
| 个人信息 | `/dashboard/user-center/user-info` | 查看和修改个人资料 |
| 我的收藏 | `/dashboard/user-center/user-star` | 查看自己点赞或收藏的文章 |
| 我的评论 | `/dashboard/user-center/user-comment` | 查看自己的评论 |
| 我的反馈 | `/dashboard/user-center/user-feedback` | 查看自己的反馈 |
| 用户列表 | `/dashboard/users/user-list` | 管理用户，支持冻结和解冻，需要管理员 |
| 发布文章 | `/dashboard/articles/article-publish` | 发布文章，需要管理员 |
| 文章列表 | `/dashboard/articles/article-list` | 文章查询、编辑、删除、同步重试，需要管理员 |
| 评论列表 | `/dashboard/articles/comment-list` | 评论查询与删除，需要管理员 |
| 图片列表 | `/dashboard/images/image-list` | 图片查询与删除，需要管理员 |
| 反馈列表 | `/dashboard/system/feedback-list` | 查看用户反馈、回复反馈，需要管理员 |
| 广告列表 | `/dashboard/system/advertisement-list` | 广告新增、编辑、删除，需要管理员 |
| 友链列表 | `/dashboard/system/friend-link-list` | 友链新增、编辑、删除，需要管理员 |
| 登录日志 | `/dashboard/system/login-logs` | 查看用户登录日志，需要管理员 |
| AI 列表 | `/dashboard/system/ai-list` | 管理可用 AI 模型，需要管理员 |
| 应用配置 | `/dashboard/system/app-config/*` | 网站、系统、邮箱、QQ、七牛、JWT、高德、AI 配置，需要管理员 |

后台布局外壳是 `views/dashboard/index.vue`，负责：

- 左侧菜单。
- 顶部面包屑。
- 用户登录状态入口。
- 后台标签页。
- 移动端抽屉菜单适配。

### 6.4 路由权限守卫

路由守卫在 `src/router/index.ts` 底部：

1. 每次跳转前调用 `userStore.initializeUserInfo()` 初始化用户状态。
2. 如果目标路由需要登录，但当前未登录，则弹出提示并打开登录弹层。
3. 如果目标路由需要管理员，但当前用户不是管理员，则提示权限不足并返回上一页。
4. 普通页面直接放行。

当前权限判断逻辑来自 `src/stores/user.ts`：

- `role_id !== 0` 视为已登录。
- `role_id === 2` 视为管理员。

## 7. API 接口模块说明

接口封装集中在 `src/api`。所有普通接口都通过 `src/utils/request.ts` 中的 Axios 实例发起请求。

### 7.1 通用响应格式

前端约定后端返回格式为：

```ts
export interface ApiResponse<T> {
  code: number;
  msg: string;
  data: T;
}
```

一般情况下：

- `code === 0` 表示成功。
- `code !== 0` 表示业务错误，前端会显示 `msg`。
- 如果 `data.reload` 为真，前端会清理登录状态并打开登录弹层。

### 7.2 请求封装

`src/utils/request.ts` 做了这些事：

- `baseURL` 使用 `import.meta.env.VITE_BASE_API`，当前为 `/api`。
- `timeout` 默认为 10 秒。
- `withCredentials: true`，允许跨域携带 cookie。
- 每个请求默认带上 `Content-Type: application/json`。
- 每个请求自动带上 `x-access-token`，值来自 `userStore.state.accessToken`。
- 如果响应头包含 `new-access-token`，自动刷新本地 token。
- 统一处理 403、404、500 等错误提示。
- 登录失效时清理 `localStorage`，重置用户状态并打开登录弹窗。

### 7.3 开发代理

`vite.config.ts` 里配置了代理：

```ts
proxy: {
  "/api": {
    target: env.VITE_SERVER_URL,
    changeOrigin: true,
    cookieDomainRewrite: {
      "9ztq.cn": "localhost"
    }
  },
  "/uploads": {
    target: env.VITE_SERVER_URL,
    changeOrigin: true
  }
}
```

含义：

- 前端请求 `/api/...` 时，开发服务器会转发到 `VITE_SERVER_URL`。
- 上传或访问 `/uploads/...` 时，也会转发到后端。
- `cookieDomainRewrite` 方便本地开发时把线上 cookie 域改写到 `localhost`。

生产环境需要由 Nginx、Caddy、网关或后端服务自行处理 `/api` 和 `/uploads` 的反向代理，Vite dev proxy 只在开发环境生效。

### 7.4 `common.ts`

通用类型模块，主要提供：

- `Model`：基础模型字段，如 `id`、`created_at`、`updated_at`。
- `PageInfo`：分页请求参数。
- `PageResult<T>`：分页响应结果。
- `Hit<T>`：搜索命中结果，常用于文章搜索、收藏列表等。

### 7.5 `base.ts`

基础能力接口：

- `captcha()`：获取验证码。
- `sendEmailVerificationCode()`：发送邮箱验证码。
- `qqLoginURL()`：获取 QQ 登录跳转地址。

主要用于登录、注册、找回密码、第三方登录。

### 7.6 `user.ts`

用户模块接口：

- 注册：`register()`。
- 登录：`login()`。
- 退出登录：`logout()`。
- 忘记密码：`forgotPassword()`。
- 重置密码：`userResetPassword()`。
- 获取当前用户信息：`userInfo()`。
- 修改用户信息：`userChangeInfo()`。
- 获取用户卡片信息：`userCard()`。
- 获取天气：`userWeather()`。
- 获取用户活跃图数据：`userChart()`。
- 用户列表：`userList()`。
- 冻结用户：`userFreeze()`。
- 解冻用户：`userUnfreeze()`。
- 登录日志：`userLoginList()`。

前台和后台都会使用这个模块。后台用户管理、个人中心、登录注册相关功能都依赖它。

### 7.7 `article.ts`

文章模块接口：

- 点赞文章：`articleLike()`。
- 判断是否已点赞：`articleIsLike()`。
- 查看点赞文章列表：`articleLikesList()`。
- 创建文章：`articleCreate()`。
- 删除文章：`articleDelete()`。
- 更新文章：`articleUpdate()`。
- 文章列表：`articleList()`。
- 文章详情：`articleInfoByID()`。
- 搜索文章：`articleSearch()`。
- 获取分类：`articleCategory()`。
- 获取标签：`articleTags()`。
- 文章同步重试：`articleSyncRetry()`。
- 清理同步状态：`articleSyncClear()`。

这个模块是博客核心业务。前台文章列表、搜索、文章详情、点赞，后台文章发布和管理都依赖它。

### 7.8 `comment.ts`

评论模块接口：

- 创建评论：`commentCreate()`。
- 删除评论：`commentDelete()`。
- 当前用户评论：`commentInfo()`。
- 某篇文章评论：`commentInfoByArticleID()`。
- 最新评论：`commentNew()`。
- 后台评论列表：`commentList()`。

文章详情页使用它加载评论和发表评论；后台评论管理使用它查询和删除评论。

### 7.9 `website.ts`

网站公共信息模块：

- 网站基本信息：`websiteInfo()`。
- 首页轮播图：`websiteCarousel()`。
- 热点新闻：`websiteNews()`。
- 日历信息：`websiteCalendar()`。
- 页脚链接：`websiteFooterLink()`。
- 添加轮播图：`websiteAddCarousel()`。
- 取消轮播图：`websiteCancelCarousel()`。
- 创建页脚链接：`websiteCreateFooterLink()`。
- 删除页脚链接：`websiteDeleteFooterLink()`。

`websiteNews()` 对知乎热榜做了特殊兜底：当后端知乎数据为空或失败时，会尝试请求一个外部热榜接口作为 fallback，避免页面完全无数据。

### 7.10 `config.ts`

后台系统配置接口：

- 网站配置：`getWebsite()`、`updateWebsite()`。
- 系统配置：`getSystem()`、`updateSystem()`。
- 邮箱配置：`getEmail()`、`updateEmail()`。
- QQ 登录配置：`getQQ()`、`updateQQ()`。
- 七牛云配置：`getQiniu()`、`updateQiniu()`。
- JWT 配置：`getJwt()`、`updateJwt()`。
- 高德地图配置：`getGaode()`、`updateGaode()`。
- AI 配置：`getAIConfig()`、`updateAIConfig()`。

后台的 `/dashboard/system/app-config/*` 页面基本都围绕这个模块展开。

### 7.11 `image.ts`

图片管理接口：

- 图片列表：`imageList()`。
- 图片删除：`imageDelete()`。

上传接口没有在 `image.ts` 里封装成函数，而是在多个表单中通过 Element Plus Upload 或 `axios.post('/api/image/upload', form)` 直接调用：

```text
/api/image/upload
```

使用图片上传的地方包括文章封面、友链图标、广告图片、网站 logo、二维码等。

### 7.12 `friend-link.ts`

友链模块接口：

- 前台友链信息：`friendLinkInfo()`。
- 创建友链：`friendLinkCreate()`。
- 删除友链：`friendLinkDelete()`。
- 更新友链：`friendLinkUpdate()`。
- 后台友链列表：`friendLinkList()`。

前台 `/friend-link` 用于展示友链，后台用于维护友链数据。

### 7.13 `advertisement.ts`

广告模块接口：

- 前台广告信息：`advertisementInfo()`。
- 创建广告：`advertisementCreate()`。
- 删除广告：`advertisementDelete()`。
- 更新广告：`advertisementUpdate()`。
- 后台广告列表：`advertisementList()`。

前台组件 `components/pages/Advertisement.vue` 展示广告，后台系统管理里维护广告。

### 7.14 `feedback.ts`

反馈模块接口：

- 提交反馈：`feedbackCreate()`。
- 当前用户反馈：`feedbackInfo()`。
- 删除反馈：`feedbackDelete()`。
- 回复反馈：`feedbackReply()`。
- 后台反馈列表：`feedbackList()`。
- 最新反馈：`feedbackNew()`。

前台反馈组件和后台反馈管理都依赖这个模块。

### 7.15 `ai.ts`

AI 对话与模型管理接口：

- 普通 AI 对话：`aiChat()`。
- 流式 AI 对话：`aiChatStream()`。
- 快捷回复：`getAIQuickReplies()`。
- 聊天可用模型：`getAIChatModels()`。
- 后台模型列表：`getAIModelList()`。
- 创建模型：`createAIModel()`。
- 批量创建模型：`bulkCreateAIModels()`。
- 更新模型：`updateAIModel()`。
- 删除模型：`deleteAIModel()`。
- 更新当前聊天模型：`updateCurrentAIModel()`。
- 后台更新当前模型：`updateAdminCurrentAIModel()`。

`aiChatStream()` 使用浏览器原生 `fetch` 读取 `text/event-stream`，支持后端逐段返回：

- `model`：当前使用的模型。
- `sources`：参考文章来源。
- `delta`：增量回答文本。
- `done`：回答结束。
- `error`：流式过程错误。

### 7.16 `wechat.ts`

微信分享配置接口：

- `getWechatJSConfig(url)`：根据当前页面 URL 获取微信 JS SDK 所需的签名配置。

它被 `src/utils/wechatShare.ts` 使用，用于文章详情页在微信浏览器中的分享标题、描述、链接和封面图配置。

## 8. 状态管理模块

状态管理在 `src/stores` 中。

### 8.1 `user.ts`

用户状态模块，负责：

- 保存当前用户信息。
- 保存 access token。
- 登录、注册、登出。
- 首次进入时初始化用户信息。
- 判断是否登录。
- 判断是否管理员。
- 使用 `localStorage` 保存“之前是否登录过”的状态。

这个 store 是权限路由和接口请求 token 的核心。

### 8.2 `website.ts`

网站信息模块，负责：

- 缓存网站 logo、标题、备案、社交链接、站长信息等。
- 调用 `websiteInfo()` 初始化网站配置。

`src/stores/index.ts` 中给 Pinia 注册了插件，创建 `website` store 时会自动调用 `initializeWebsite()`。

### 8.3 `layout.ts`

布局和 UI 状态模块，负责：

- 后台菜单是否折叠。
- 登录、注册、忘记密码、重置密码弹层是否显示。
- 文章、广告、友链、反馈等新增/编辑弹窗状态。
- 多个后台表格刷新标记，例如 `shouldRefreshArticleTable`、`shouldRefreshCommentTable`。

这个模块更像全局 UI 事件中心。很多表单提交成功后会把某个 `shouldRefresh...` 标记设为 `true`，对应列表页监听到后重新拉取数据。

### 8.4 `tag.ts`

后台标签页状态模块，负责：

- 保存后台打开过的标签。
- 添加标签。
- 删除标签。
- 使用 `localStorage` 持久化标签列表。

## 9. 组件模块说明

### 9.1 `components/layout`

布局组件：

- `WebNavbar.vue`：前台导航栏。
- `WebFooter.vue`：前台页脚，展示网站信息、备案、社交链接、页脚链接。
- `Carousel.vue`：首页轮播图。
- `Breadcrumb.vue`：后台面包屑。
- `DashboardMenu.vue`：后台左侧菜单。
- `DashboardTag.vue`：后台标签页。

### 9.2 `components/common`

通用交互组件：

- `AuthPopover.vue`：登录注册弹层入口，包含 QQ 登录触发。
- `AIChatWidget.vue`：右下角悬浮 AI 入口。
- `AIChatPanel.vue`：AI 对话面板，处理模型、历史、流式回答展示。
- `CommentItem.vue`：评论列表和回复展示。
- `UserCardPopover.vue`：用户信息悬浮卡片。

### 9.3 `components/forms`

表单组件：

- 用户相关：`LoginForm.vue`、`RegisterForm.vue`、`ForgotPasswordForm.vue`、`PasswordResetForm.vue`。
- 文章相关：`ArticleCreateForm.vue`、`ArticleUpdateForm.vue`。
- 友链相关：`FriendLinkCreateForm.vue`、`FriendLinkUpdateForm.vue`。
- 广告相关：`AdvertisementCreateForm.vue`、`AdvertisementUpdateForm.vue`。
- 反馈相关：`FeedbackReplyForm.vue`。
- AI 模型相关：`AIModelForm.vue`。

这些表单通常不直接控制列表刷新，而是提交成功后修改 `layoutStore` 中的刷新标记。

### 9.4 `components/pages`

前台页面区块：

- `ArticleList.vue`：文章列表和筛选。
- `Advertisement.vue`：广告展示。
- `Calendar.vue`：日历信息。
- `DailyNews.vue`：热点新闻。
- `Feedback.vue`：反馈提交和最新反馈。
- `ProfileCard.vue`：个人资料卡。
- `RecentComments.vue`：最新评论。
- `TagCloud.vue`：标签云。

### 9.5 `components/widgets`

小组件：

- `Logo.vue`：网站 logo 和品牌展示。
- `UserCard.vue`：用户卡片。
- `UserActivityChart.vue`：用户活跃图表。

## 10. 开发操作指南

### 10.1 新增一个后端接口调用

推荐流程：

1. 在 `src/api` 下找到对应业务文件，例如文章接口放到 `article.ts`。
2. 定义请求参数类型和响应数据类型。
3. 使用 `service` 发起请求。
4. 在页面或组件中 import 这个接口函数。
5. 判断 `res.code === 0` 后再更新页面状态。

示例：

```ts
export interface ExampleRequest {
  id: number;
}

export const exampleApi = (data: ExampleRequest): Promise<ApiResponse<undefined>> => {
  return service({
    url: "/example/action",
    method: "post",
    data,
  });
};
```

### 10.2 新增一个前台页面

推荐流程：

1. 在 `src/views/web` 下新增页面目录。
2. 在 `src/router/index.ts` 的 `/` 子路由里新增路由配置。
3. 如果需要导航入口，修改 `components/layout/WebNavbar.vue`。
4. 如果需要接口数据，在 `src/api` 中补充对应接口。
5. 如果页面需要分享信息，调用 `updateShareMeta()`。

### 10.3 新增一个后台页面

推荐流程：

1. 在 `src/views/dashboard` 下按业务归类新增页面。
2. 在 `src/router/index.ts` 的 `/dashboard` 子路由里新增路由。
3. 管理员页面记得配置 `requiresAdmin: true`。
4. 在 `DashboardMenu.vue` 中添加菜单入口。
5. 如果页面需要弹窗或刷新列表，可以在 `layoutStore` 中增加对应状态字段。

### 10.4 表格列表与表单弹窗协作

本项目常见模式是：

1. 列表页展示数据。
2. 点击新增或编辑时，设置 `layoutStore.state.xxxVisible = true`。
3. 表单组件提交成功后关闭弹窗。
4. 表单组件设置 `layoutStore.state.shouldRefreshXxxTable = true`。
5. 列表页 watch 这个标记，重新请求列表数据。
6. 列表页把刷新标记改回 `false`。

这种方式避免了跨层级组件之间传递太多事件。

### 10.5 图片上传

上传地址统一是：

```text
${VITE_BASE_API}/image/upload
```

本地默认就是：

```text
/api/image/upload
```

开发时如果上传失败，优先检查：

- 后端是否实现 `/image/upload`。
- Vite 是否把 `/api` 正确代理到后端。
- 后端上传目录和七牛云配置是否正确。
- 登录 token 是否有效。

## 11. 部署说明

### 11.1 构建

```bash
npm run build
```

构建产物在：

```text
dist
```

把 `dist` 部署到静态服务器即可。

### 11.2 生产环境代理

开发环境下 `/api` 和 `/uploads` 由 Vite 代理。生产环境不再有 Vite dev server，所以需要在线上服务器配置代理。

例如线上可以约定：

- `/` 返回前端 `dist` 静态资源。
- `/api` 转发到后端服务。
- `/uploads` 转发到后端上传资源目录或对象存储资源。

如果前后端部署在同一域名下，前端保留 `VITE_BASE_API=/api` 会比较简单。

### 11.3 分享与站点地址

`VITE_SITE_URL` 会影响：

- 页面 canonical URL。
- Open Graph meta。
- Twitter card meta。
- 微信分享链接。
- 默认分享图片地址。

上线前应确认它是最终公网域名，例如：

```env
VITE_SITE_URL = https://9ztq.cn
```

## 12. 常见问题

### 12.1 页面能打开，但接口 404

检查：

- 后端服务是否启动。
- `.env` 里的 `VITE_SERVER_URL` 是否指向正确后端。
- 后端是否注册了对应路径。
- 请求方法是否正确，比如 GET/POST/PUT/DELETE。
- 修改后端路由后是否重启了后端服务。

### 12.2 登录后很快失效

检查：

- 后端 JWT 配置是否正确。
- 响应头 `new-access-token` 是否按前端约定返回。
- Cookie 域名是否正确。
- 本地开发时 `cookieDomainRewrite` 是否满足当前访问域名。

### 12.3 后台页面提示权限不足

前端用 `role_id === 2` 判断管理员。如果账号已经登录但仍然无法进入后台管理模块，需要确认后端返回的用户角色是否为管理员。

### 12.4 80 端口启动失败

默认开发端口是 80。可以改用：

```bash
npm run dev -- --port 5173
```

或者修改 `vite.config.ts` 中的 `server.port`。

### 12.5 上传图片失败

检查：

- `/api/image/upload` 是否可访问。
- 当前用户是否登录且 token 有效。
- 后端上传服务或对象存储配置是否正确。
- 如果使用七牛云，检查七牛配置页中的 bucket、access key、secret key、域名等配置。

### 12.6 热点新闻没有数据

`websiteNews()` 会优先请求后端 `/website/news`。知乎热榜为空时会尝试外部 fallback。如果仍然没有数据，可能是：

- 后端接口返回为空。
- 外部热榜接口不可用。
- 浏览器或服务器网络无法访问外部接口。

### 12.7 微信分享无效

检查：

- 是否在微信浏览器内打开。
- 后端 `/wechat/js-config` 是否正常返回签名。
- `VITE_SITE_URL` 是否是公网域名。
- 微信公众号 JS 安全域名是否配置正确。
- 当前分享 URL 与后端签名 URL 是否一致。

## 13. 新人接手建议

第一次接手这个项目，可以按下面顺序阅读代码：

1. 先看 `package.json`，了解启动、构建命令和依赖。
2. 再看 `.env` 和 `vite.config.ts`，弄清楚前端如何连接后端。
3. 看 `src/main.ts` 和 `src/App.vue`，理解应用启动过程。
4. 看 `src/router/index.ts`，理解页面结构和权限。
5. 看 `src/utils/request.ts`，理解接口请求、token、错误处理。
6. 看 `src/stores/user.ts`，理解登录状态和管理员判断。
7. 看 `src/api/article.ts`、`src/api/user.ts`、`src/api/config.ts`，理解主要业务接口。
8. 看 `src/views/web/article/index.vue`，理解文章详情、评论、点赞、分享的完整页面流程。
9. 看 `src/views/dashboard/index.vue`，理解后台整体布局。
10. 看具体后台页面，例如 `article-list.vue`、`user-list.vue`、`site-config.vue`，理解表格、表单和刷新机制。

## 14. 快速命令汇总

```bash
# 安装依赖
npm install

# 启动开发服务
npm run dev

# 指定端口启动
npm run dev -- --port 5173

# 类型检查
npm run type-check

# 构建
npm run build

# 预览构建产物
npm run preview
```

如果使用 pnpm，对应命令一般是：

```bash
pnpm install
pnpm dev
pnpm type-check
pnpm build
pnpm preview
```

## 15. 总结

这个项目的核心不是单一页面，而是一套完整的博客 Web 端：

- 前台负责展示内容和用户互动。
- 后台负责管理内容、用户、系统配置和 AI 能力。
- `src/api` 是前端和后端服务之间的边界。
- `src/router` 控制页面结构和权限。
- `src/stores` 保存登录、布局和网站信息等跨页面状态。
- `src/components` 提供表单、布局、通用交互和页面区块。

接手开发时，优先搞清楚“路由指向哪个页面，页面调用哪个 API，API 由哪个后端接口提供”，基本就能顺着项目结构定位大部分功能。
