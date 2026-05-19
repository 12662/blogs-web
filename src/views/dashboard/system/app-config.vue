<template>
  <div class="system-config">
    <el-container>
      <el-aside width="160px">
        <el-menu :collapse-transition="false" :router="true" :default-active="$route.path">
          <template v-for="item in menuList">
            <el-menu-item :index="generatePathForSingleItem(item)">
              <span>{{ item.title }}</span>
            </el-menu-item>
          </template>
        </el-menu>
      </el-aside>
      <el-main>
        <router-view/>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
interface MenuItem {
  title: string;
  name: string;
}

const menuList: MenuItem[] = [
  {
    title: "网站配置",
    name: "site-config",
  },
  {
    title: "系统配置",
    name: "system-config",
  },
  {
    title: "邮箱配置",
    name: "email-config",
  },
  {
    title: "QQ登录配置",
    name: "qq-config",
  },
  {

    title: "七牛云配置",
    name: "qiniu-config",
  },
  {
    title: "jwt配置",
    name: "jwt-config",
  },
  {
    title: "高德配置",
    name: "gaode-config",
  },
  {
    title: "AI 配置",
    name: "ai-config",
  }
]

function generatePathForSingleItem(item: MenuItem): string {
  return '/dashboard/system/app-config/' + item.name;
}
</script>

<style scoped lang="scss">
.el-menu{
  height: 100%;
}

@media (max-width: 768px) {
  .system-config {
    width: 100%;
    overflow-x: hidden;

    > .el-container {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    > .el-container > .el-aside {
      width: 100% !important;
      height: auto;
      border-right: none;
      border-bottom: 1px solid var(--el-border-color-lighter);
      overflow-x: auto;
      overflow-y: hidden;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }
    }

    .el-menu {
      display: flex;
      width: max-content;
      min-width: 100%;
      height: 48px;
      border-right: none;
      border-bottom: none;
      background-color: #fff;
    }

    .el-menu-item {
      flex: 0 0 auto;
      height: 48px;
      padding: 0 14px;
      line-height: 48px;
      font-size: 14px;
    }

    > .el-container > .el-main {
      width: 100%;
      min-width: 0;
      padding: 14px 0 0;
      overflow-x: hidden;
      box-sizing: border-box;
    }
  }
}
</style>

<style lang="scss">
@media (max-width: 768px) {
  .dashboard .system-config {
    .site-config,
    .system-config,
    .email-config,
    .qq-config,
    .qiniu-config,
    .jwt-config,
    .gaode-config,
    .ai-config {
      display: block;
      width: 100%;
      min-width: 0;
      overflow-x: hidden;
    }

    .website-info,
    .personal-info,
    .footer-link,
    .carousel-info,
    .info {
      margin-bottom: 14px;
      padding: 14px;
      border: 1px solid var(--el-border-color-lighter);
      border-radius: 8px;
      background-color: #fff;
      box-sizing: border-box;
    }

    .title {
      margin-bottom: 12px;
      border-left: 4px solid var(--el-color-primary);
      padding-left: 10px;
      gap: 0;
    }

    .title .el-row {
      font-size: 18px !important;
      line-height: 1.35;
    }

    .content {
      margin: 0 !important;
    }

    .el-form {
      width: 100% !important;
      max-width: 100% !important;
    }

    .el-form-item {
      display: block;
      margin-bottom: 14px;
    }

    .el-form-item__label {
      justify-content: flex-start;
      height: auto;
      margin-bottom: 6px;
      line-height: 1.4;
      font-size: 14px;
    }

    .el-form-item__content {
      width: 100%;
      min-width: 0;
    }

    .el-input,
    .el-select,
    .el-textarea {
      width: 100% !important;
      max-width: 100%;
    }

    .el-upload,
    .el-upload-dragger {
      width: 100%;
      max-width: 100%;
    }

    .el-upload-dragger {
      min-height: 116px;
      border-radius: 8px;
    }

    .el-upload .el-image {
      display: block;
      max-width: 100%;
      height: 96px !important;
      margin: 0 auto;
    }

    .upload-content {
      height: 96px !important;
      text-align: center;
    }

    .el-upload__tip {
      margin-top: 8px;
      color: var(--el-text-color-secondary);
      font-size: 12px;
      line-height: 1.5;
      word-break: break-word;
    }

    .clear-button,
    .delete-button,
    .button-group {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 10px;
    }

    .clear-button .el-button,
    .delete-button .el-button {
      margin-left: 0 !important;
      margin-bottom: 0 !important;
    }

    .carousel-item {
      display: block !important;
      max-width: 100% !important;
      padding: 0 !important;
      margin-bottom: 12px;
    }

    .carousel-item .el-image {
      width: 100%;
      height: auto !important;
      max-height: 180px;
      margin: 0 0 8px !important;
      border-radius: 8px;
      overflow: hidden;
    }
  }
}
</style>
