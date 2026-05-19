<template>
  <div class="about">
    <web-navbar :noScroll="true"/>
    <el-container class="main-content">
      <div class="container">
        <el-main>
          <!-- 分块展示，避免长 Markdown 挤在一个大卡片里 -->
          <div class="about-mobile-cards">
            <section v-for="group in techGroups" :key="group.title" class="tech-group">
              <h2>{{ group.title }}</h2>
              <div v-for="card in group.cards" :key="card.title" class="tech-card">
                <h3>{{ card.title }}</h3>
                <div class="tech-list">
                  <div v-for="item in card.items" :key="item.name" class="tech-item">
                    <strong>{{ item.name }}</strong>
                    <span>{{ item.desc }}</span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </el-main>
      </div>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import WebNavbar from "@/components/layout/WebNavbar.vue";

const techGroups = [
  {
    title: "后端技术栈",
    cards: [
      {
        title: "Web 服务",
        items: [
          {name: "Gin", desc: "Go 生态里的轻量级 Web 框架，负责路由、中间件和接口响应。"},
          {name: "Gin-Contrib Sessions", desc: "Gin 的会话中间件，用来保存登录态和临时访问状态。"},
        ],
      },
      {
        title: "数据与缓存",
        items: [
          {name: "GORM", desc: "Go 常用 ORM，把数据库表映射成结构体，简化增删改查。"},
          {name: "MySQL", desc: "关系型数据库，用来保存文章、用户、评论等核心业务数据。"},
          {name: "Redis", desc: "内存型数据存储，适合缓存热点数据、验证码和会话信息。"},
        ],
      },
      {
        title: "认证与安全",
        items: [
          {name: "JWT", desc: "基于 Token 的身份凭证，用于接口鉴权和用户身份识别。"},
          {name: "Base64Captcha", desc: "图形验证码库，用来降低自动化提交和恶意请求风险。"},
        ],
      },
      {
        title: "服务能力",
        items: [
          {name: "Zap", desc: "高性能结构化日志库，方便记录请求、错误和运行状态。"},
          {name: "Cron", desc: "定时任务调度库，适合处理周期同步、清理和统计任务。"},
          {name: "Email", desc: "邮件发送库，可用于通知、验证码或后台消息提醒。"},
          {name: "七牛云 SDK", desc: "对象存储接入工具，用来上传和管理图片、附件等静态资源。"},
          {name: "Elasticsearch", desc: "搜索引擎服务，用于文章检索和关键词匹配。"},
          {name: "配置管理", desc: "统一维护数据库、缓存、鉴权和第三方服务参数，方便不同环境切换。"},
        ],
      },
    ],
  },
  {
    title: "前端技术栈",
    cards: [
      {
        title: "核心框架",
        items: [
          {name: "Vue 3", desc: "渐进式前端框架，负责页面组件、响应式状态和交互逻辑。"},
          {name: "TypeScript", desc: "给 JavaScript 增加类型约束，提升组件和接口调用的可靠性。"},
          {name: "Vite", desc: "现代构建工具，提供快速启动、热更新和生产打包能力。"},
        ],
      },
      {
        title: "应用组织",
        items: [
          {name: "Vue Router", desc: "前端路由管理器，控制页面跳转和嵌套路由展示。"},
          {name: "Pinia", desc: "Vue 官方推荐的状态管理库，用来组织跨页面共享数据。"},
          {name: "Axios", desc: "HTTP 请求库，负责和后端 API 进行数据通信。"},
        ],
      },
      {
        title: "界面与展示",
        items: [
          {name: "Element Plus", desc: "Vue 3 UI 组件库，提供表单、弹窗、表格等基础界面组件。"},
          {name: "Sass", desc: "CSS 预处理器，让样式分层、变量和嵌套写法更易维护。"},
          {name: "ECharts", desc: "数据可视化图表库，用于后台统计图和趋势展示。"},
        ],
      },
      {
        title: "工程效率",
        items: [
          {name: "@vitejs/plugin-vue", desc: "让 Vite 正确解析 Vue 单文件组件并支持热更新。"},
          {name: "unplugin-auto-import", desc: "自动导入常用 API，减少重复 import。"},
          {name: "unplugin-vue-components", desc: "按需引入组件，减少手动注册和打包冗余。"},
          {name: "vue-tsc", desc: "专门检查 Vue 文件类型问题，补足构建前的类型校验。"},
        ],
      },
    ],
  },
]
</script>

<style scoped lang="scss">
.about {
  .main-content {
    margin-top: 70px;
    display: flex;
    justify-content: center;

    .container {
      display: flex;
      max-width: 1400px;
      width: 100%;

      .el-main {
        width: 100%;
      }

      .about-mobile-cards {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 18px;
        padding: 24px 20px 36px;
        box-sizing: border-box;
      }

      .tech-group {
        min-width: 0;
        display: flex;
        flex-direction: column;
        padding: 18px;
        border: 1px solid var(--el-border-color-lighter);
        border-radius: 8px;
        background-color: #fff;
        box-shadow: 0 12px 30px rgba(31, 45, 61, 0.08);
        box-sizing: border-box;

        h2 {
          margin: 0 0 14px;
          color: var(--el-text-color-primary);
          font-size: 20px;
          line-height: 1.35;
        }
      }

      .tech-card {
        padding: 13px 14px;
        border: 1px solid var(--el-border-color-lighter);
        border-radius: 8px;
        background-color: var(--el-fill-color-lighter);
        text-align: left;

        &:last-child {
          flex: 1;
        }

        & + .tech-card {
          margin-top: 10px;
        }

        h3 {
          margin: 0 0 6px;
          color: var(--el-text-color-primary);
          font-size: 15px;
          line-height: 1.4;
        }

        .tech-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .tech-item {
          display: grid;
          grid-template-columns: minmax(112px, 0.34fr) minmax(0, 1fr);
          gap: 12px;
          align-items: start;
          padding-top: 10px;
          border-top: 1px solid var(--el-border-color-light);

          &:first-child {
            padding-top: 0;
            border-top: 0;
          }

          strong {
            color: var(--el-text-color-primary);
            font-size: 14px;
            line-height: 1.65;
          }

          span {
            color: var(--el-text-color-regular);
            font-size: 14px;
            line-height: 1.65;
          }
        }
      }
    }
  }
}

@media (max-width: 900px) {
  .about {
    .main-content {
      .container {
        .about-mobile-cards {
          grid-template-columns: 1fr;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .about {
    .main-content {
      margin-top: 62px;
      padding: 16px 12px 24px;
      box-sizing: border-box;

      .container {
        display: block;

        .el-main {
          padding: 0;
        }

        .about-mobile-cards {
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding: 0;
        }

        .tech-group {
          padding: 14px;
          border: 1px solid var(--el-border-color-lighter);
          border-radius: 8px;
          background-color: #fff;
          box-shadow: 0 8px 24px rgba(31, 45, 61, 0.08);
          box-sizing: border-box;

          h2 {
            margin: 0 0 12px;
            color: var(--el-text-color-primary);
            font-size: 20px;
            line-height: 1.35;
          }
        }

        .tech-card {
          padding: 12px;
          border: 1px solid var(--el-border-color-lighter);
          border-radius: 8px;
          background-color: var(--el-fill-color-lighter);
          text-align: left;

          & + .tech-card {
            margin-top: 10px;
          }

          h3 {
            margin: 0 0 6px;
            color: var(--el-text-color-primary);
            font-size: 16px;
            line-height: 1.4;
          }

          .tech-item {
            grid-template-columns: 1fr;
            gap: 2px;
          }
        }
      }
    }
  }
}

@media (max-width: 480px) {
  .about {
    .main-content {
      padding: 14px 10px 22px;
    }
  }
}
</style>
