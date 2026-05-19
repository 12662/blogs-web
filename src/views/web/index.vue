<template>
  <div class="web">
    <el-container>
      <router-view/>
      <el-footer v-if="!route.meta.hideFooter">
        <web-footer/>
      </el-footer>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import WebFooter from "@/components/layout/WebFooter.vue";
import {useRoute} from "vue-router";

const route = useRoute();
</script>

<style scoped lang="scss">
.web {
  .el-footer {
    height: auto;
    border: 1px solid #DCDFE6;
  }
}
</style>
