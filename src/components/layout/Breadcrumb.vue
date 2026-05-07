<template>
  <div class="breadcrumb">
    <el-breadcrumb separator="/">
      <template v-for="item in route.matched">
        <el-breadcrumb-item v-if="item.components" :to="{ path: item.path }"> {{ item.meta.title }}</el-breadcrumb-item>
        <el-breadcrumb-item v-else>{{ item.meta.title }}</el-breadcrumb-item>
      </template>
    </el-breadcrumb>
  </div>
</template>

<script setup lang="ts">
import {useRoute} from "vue-router";

const route = useRoute()
</script>

<style scoped lang="scss">
.el-breadcrumb {
  font-size: 18px;
  padding-bottom: 15px;
  padding-top: 15px;
}

@media (max-width: 768px) {
  .el-breadcrumb {
    display: flex;
    max-width: 100%;
    padding-top: 12px;
    padding-bottom: 12px;
    overflow: hidden;
    font-size: 14px;
    white-space: nowrap;
  }
}
</style>
