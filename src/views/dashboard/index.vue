<template>
  <div class="dashboard">
    <el-container>
      <el-aside :class="{collapsed: isCollapse}">
        <logo/>
        <dashboard-menu/>
      </el-aside>
      <el-container>
        <el-header>
          <div class="header-top">
            <el-button class="mobile-menu-button" icon="Menu" text @click="mobileMenuVisible = true"/>
            <breadcrumb/>
            <div class="header-top-right">
              <auth-popover/>
            </div>
          </div>
          <dashboard-tag/>
        </el-header>
        <el-main>
          <router-view/>
        </el-main>
      </el-container>
    </el-container>

    <el-drawer
        v-model="mobileMenuVisible"
        class="dashboard-menu-drawer"
        direction="ltr"
        size="82%"
        :with-header="false"
    >
      <div class="drawer-logo">
        <logo/>
      </div>
      <dashboard-menu/>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import Logo from "@/components/widgets/Logo.vue";
import Breadcrumb from "@/components/layout/Breadcrumb.vue";
import DashboardMenu from "@/components/layout/DashboardMenu.vue";
import {computed, ref, watch} from "vue";
import DashboardTag from "@/components/layout/DashboardTag.vue";
import AuthPopover from "@/components/common/AuthPopover.vue";
import {useLayoutStore} from "@/stores/layout";
import {useRoute} from "vue-router";

const store = useLayoutStore()
const isCollapse = computed(() => store.state.isCollapse)
const mobileMenuVisible = ref(false)
const route = useRoute()

watch(() => route.fullPath, () => {
  mobileMenuVisible.value = false
})
</script>

<style scoped lang="scss">
.dashboard {
  display: flex;
  min-width: 0;

  .el-aside {
    border: 1px solid #DCDFE6;
    width: 240px;
    height: 100vh;
    &::-webkit-scrollbar{
      display: none;
    }
  }

  .el-aside.collapsed {
    width: 64px;
  }

  .el-header {
    height: auto;
    border: 1px solid #DCDFE6;

    .header-top {
      display: flex;
      border-bottom: 1px solid #DCDFE6;

      .header-top-right {
        margin-left: auto;
        margin-top: auto;
        margin-bottom: auto;


      }
    }
  }

  .el-main{
    height: calc(100vh - 100px);
    &::-webkit-scrollbar{
      display: none;
    }
  }

  .mobile-menu-button {
    display: none;
  }
}

@media (max-width: 768px) {
  .dashboard {
    display: block;
    width: 100%;
    min-height: 100vh;
    overflow-x: hidden;

    > .el-container {
      display: flex;
      flex-direction: column;
      width: 100%;
      min-width: 0;
    }

    .el-aside {
      display: none;
    }

    .el-aside + .el-container {
      width: 100%;
      min-width: 0;
    }

    .el-header {
      padding: 0 10px;
      border-left: none;
      border-right: none;

      .header-top {
        align-items: center;
        gap: 8px;
        min-width: 0;

        .mobile-menu-button {
          display: inline-flex;
          flex: 0 0 auto;
          width: 36px;
          height: 36px;
          padding: 0;
          font-size: 20px;
        }

        .breadcrumb {
          min-width: 0;
          flex: 1;
          overflow: hidden;
        }

        .header-top-right {
          flex: 0 0 auto;
        }
      }
    }

    .el-main {
      width: 100%;
      min-width: 0;
      height: auto;
      min-height: calc(100vh - 104px);
      padding: 12px;
      box-sizing: border-box;
      overflow-x: hidden;
    }
  }
}
</style>

<style lang="scss">
@media (max-width: 768px) {
  .dashboard {
    .el-card {
      border-radius: 8px;
    }

    .el-card__body {
      padding: 14px;
      box-sizing: border-box;
    }

    .el-col,
    [class*="el-col-"] {
      width: 100% !important;
      max-width: 100% !important;
      flex: 0 0 100% !important;
    }

    .title {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }

    .title .el-row {
      font-size: 20px !important;
      line-height: 1.35;
    }

    .title .el-button-group {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      width: 100%;
      margin-left: 0 !important;
    }

    .title .el-button-group .el-button {
      flex: 1 1 auto;
      margin-left: 0 !important;
    }

    [class$="-request"],
    [class*="-request "] {
      display: block !important;
      padding: 12px !important;
      margin-top: 12px !important;
      margin-bottom: 12px !important;
      box-sizing: border-box;
    }

    [class$="-request"] .el-form,
    [class*="-request "] .el-form {
      width: 100%;
      margin-left: 0 !important;
    }

    .el-form--inline .el-form-item {
      display: block;
      width: 100%;
      margin-right: 0;
      margin-bottom: 12px;
    }

    .el-form--inline .el-form-item__content,
    .el-form--inline .el-input,
    .el-form--inline .el-select {
      width: 100% !important;
    }

    .el-table {
      width: 100% !important;
      max-width: 100%;
      overflow-x: auto;
    }

    .el-table__inner-wrapper,
    .el-table__body-wrapper,
    .el-scrollbar {
      max-width: 100%;
    }

    .el-form {
      max-width: 100%;
    }

    .el-form-item {
      max-width: 100%;
    }

    .el-input,
    .el-select,
    .el-textarea,
    .el-date-editor {
      max-width: 100%;
    }

    .el-pagination {
      flex-wrap: wrap;
      gap: 8px;
      justify-content: center;
      white-space: normal;
    }

    .el-pagination__jump {
      display: none;
    }

    .el-dialog {
      width: calc(100vw - 24px) !important;
      max-width: calc(100vw - 24px);
      margin: 16px auto !important;
    }

    .el-dialog__body {
      max-height: calc(100vh - 110px);
      overflow-y: auto;
      box-sizing: border-box;
    }

    .user-info {
      display: block !important;
    }

    .user-info .content,
    .user-info .info .content,
    .user-info .operation .content,
    .user-info .card .content {
      margin: 12px 0 !important;
    }

    .password-reset-form .button-group,
    .article-create-form .button-group,
    .article-update-form .button-group {
      display: flex;
      gap: 8px;
      width: 100%;
      margin-left: 0 !important;
    }

    .password-reset-form .button-group .el-button,
    .article-create-form .button-group .el-button,
    .article-update-form .button-group .el-button {
      flex: 1 1 0;
      margin-left: 0;
    }

    .article-create-form .el-upload,
    .article-update-form .el-upload,
    .article-create-form .el-upload-dragger,
    .article-update-form .el-upload-dragger {
      width: 100%;
      max-width: 100%;
    }

    .article-create-form .el-image,
    .article-update-form .el-image {
      max-width: 100%;
    }
  }

  .el-dialog {
    width: calc(100vw - 24px) !important;
    max-width: calc(100vw - 24px);
    margin: 16px auto !important;
  }

  .el-dialog__body {
    max-height: calc(100vh - 110px);
    overflow-y: auto;
    box-sizing: border-box;
  }

  .el-drawer {
    max-width: 100vw;
  }

  .el-drawer .md-editor {
    height: calc(100vh - 140px);
  }

  .dashboard-menu-drawer {
    width: min(82vw, 320px) !important;
    max-width: 320px;
    border-radius: 0 10px 10px 0;
  }

  .dashboard-menu-drawer .el-drawer__body {
    padding: 0;
    overflow-y: auto;
  }

  .dashboard-menu-drawer .drawer-logo {
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .dashboard-menu-drawer .logo {
    display: flex;
    align-items: center;
    height: 64px;
    padding: 8px 14px;
    box-sizing: border-box;
  }

  .dashboard-menu-drawer .logo .el-image {
    width: 48px;
    height: 48px;
    flex: 0 0 48px;
  }

  .dashboard-menu-drawer .logo .brand-info {
    margin-left: 10px;
    margin-top: 0;
  }

  .dashboard-menu-drawer .logo .brand-info > div:first-child {
    font-size: 18px;
    line-height: 1.2;
  }

  .dashboard-menu-drawer .logo .brand-info > div:last-child {
    font-size: 12px;
  }

  .dashboard-menu-drawer .dashboard-menu {
    border-top: none;
  }

  .dashboard-menu-drawer .dashboard-menu .el-menu {
    max-height: none;
    overflow-y: visible;
  }
}
</style>
