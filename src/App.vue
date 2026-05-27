<template>
  <div id="app">
    <el-config-provider :locale="zhCn">
      <router-view/>
      <AIChatWidget v-if="$route.name !== 'ai'"/>
    </el-config-provider>
  </div>
</template>

<script setup lang="ts">
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import AIChatWidget from "@/components/common/AIChatWidget.vue";
import {watch} from "vue";
import {useRoute} from "vue-router";
import {useWebsiteStore} from "@/stores/website";
import {updateWebsiteShareMeta} from "@/utils/shareMeta";

const route = useRoute();
const websiteStore = useWebsiteStore();

websiteStore.initializeWebsite();

watch(
    [() => websiteStore.state.websiteInfo, () => route.fullPath],
    ([websiteInfo]) => {
      if (route.name !== "article") {
        updateWebsiteShareMeta(websiteInfo);
      }
    },
    {deep: true, immediate: true}
)
</script>

<style scoped>
</style>
