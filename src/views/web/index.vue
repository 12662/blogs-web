<template>
  <div class="web">
    <el-container>
      <router-view/>
      <el-footer>
        <web-footer/>
      </el-footer>
      <AIChatWidget/>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import AIChatWidget from "@/components/common/AIChatWidget.vue";
import WebFooter from "@/components/layout/WebFooter.vue";
</script>

<style scoped lang="scss">
.web {
  .el-footer {
    height: auto;
    border: 1px solid #DCDFE6;
  }
}
</style>
