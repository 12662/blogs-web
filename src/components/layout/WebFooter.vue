<template>
  <div class="web-footer">
    <div class="container">
      <div class="footer-left">
        <div class="full-logo">
          <el-image
              :src="websiteStore.state.websiteInfo.full_logo===''?'/image/full_logo.png':websiteStore.state.websiteInfo.full_logo"
              alt=""/>
        </div>
        <el-text>{{ websiteStore.state.websiteInfo.description }}</el-text>
      </div>
      <div class="footer-center">
        <el-space size="large" spacer="|">
          <div class="footer-link" v-for="item in footerLinkList" :key="item.title">
            <el-link :href=item.link>{{ item.title }}</el-link>
          </div>
        </el-space>
        <div class="create-at">
          <el-text>建站日期：{{ websiteStore.state.websiteInfo.created_at }} 网站已运行：{{ elapsedTime }}</el-text>
        </div>
        <div class="filing">
          <el-image src="/image/filing.png" alt=""/>
          <el-link href="https://beian.miit.gov.cn/#/Integrated/index" underline="never">
            {{ websiteStore.state.websiteInfo.icp_filing }}
          </el-link>
          <el-link :href=publicSecurityFilingLink underline="never">
            {{ websiteStore.state.websiteInfo.public_security_filing }}
          </el-link>
        </div>
        <div class="bottom">
          <div class="version">
            <el-tag type="primary" size="large">version</el-tag>
            <el-tag type="info" size="large">{{ websiteStore.state.websiteInfo.version }}</el-tag>
          </div>
          <div class="social-link">
            <el-link v-for="socialLink in socialLinks" :href=socialLink.url underline="never">
              <el-image :src=socialLink.src :alt=socialLink.alt></el-image>
            </el-link>
          </div>
        </div>
      </div>
      <div class="footer-right">
        <!-- <el-image src="/image/xiaochun_character_transparent.png" alt=""/> -->
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {useWebsiteStore} from "@/stores/website";
import {computed} from "vue";
import {ref} from "vue";
import {onUnmounted} from "vue";
import {type FooterLink, websiteFooterLink} from "@/api/website";

const footerLinkList=ref<FooterLink[]>([])

const getFooterLinkList =async ()=>{
  const res = await websiteFooterLink()
  if (res.code===0){
    footerLinkList.value=res.data
  }
}

getFooterLinkList()

const websiteStore = useWebsiteStore()

let timerId: number | null = null;
const elapsedTime = ref("");

function updateElapsedTime() {
  let creationDate = websiteStore.state.websiteInfo.created_at;
  if (creationDate) {
    let creationTimestamp = new Date(creationDate).getTime();
    let currentTimestamp = new Date().getTime();

    let totalDays = (currentTimestamp - creationTimestamp) / 1000 / (60 * 60 * 24);
    let daysPassed = Math.floor(totalDays);
    let hoursRemaining = Math.floor((totalDays - daysPassed) * 24);
    let minutesRemaining = Math.floor((totalDays - daysPassed - (hoursRemaining / 24)) * 24 * 60);
    let secondsRemaining = Math.floor((totalDays - daysPassed - (hoursRemaining / 24) - (minutesRemaining / 24 / 60)) * 24 * 60 * 60);

    elapsedTime.value = `${daysPassed}天${hoursRemaining}时${minutesRemaining}分${secondsRemaining}秒`;
  }
}

function initializeTimer() {
  updateElapsedTime();
  timerId = setInterval(updateElapsedTime, 1000);
}

onUnmounted(() => {
  clearInterval(timerId as number);
});

initializeTimer();

const publicSecurityFilingLink = computed(() => "http://www.beian.gov.cn/portal/registerSystemInfo?recordcode=" + websiteStore.state.websiteInfo.public_security_filing.match(/\d+/))
const socialLinks = computed(() => [
  {
    src: "/image/bilibili.png",
    alt: "",
    url: websiteStore.state.websiteInfo.bilibili_url
  },
  {
    src: "/image/gitee.png",
    alt: "",
    url: websiteStore.state.websiteInfo.gitee_url
  },
  {
    src: "/image/github.png",
    alt: "",
    url: websiteStore.state.websiteInfo.github_url
  },
])

</script>


<style scoped lang="scss">
.web-footer {
  display: flex;
  justify-content: center;
  width: 100%;

  .container {
    display: grid;
    grid-template-columns: 25% 50% 25%;
    align-items: center;
    gap: 0;
    max-width: 1400px;
    width: 100%;
    padding: 24px 20px;
    box-sizing: border-box;

    .footer-left {
      min-width: 0;

      .el-image {
        height: 80px;
        max-width: 100%;
      }

      .el-text {
        display: block;
        margin-top: 8px;
        line-height: 1.6;
      }
    }

    .footer-center {
      min-width: 0;
      padding: 0 5%;
      text-align: center;

      .footer-link {
        .el-link {
          margin-top: 0;
          margin-bottom: 0;
        }
      }

      .create-at {
        margin: 18px 0;
        line-height: 1.6;
      }

      .filing {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
        gap: 8px 10px;

        .el-image {
          width: 16px;
          height: 16px;
        }

        .el-link {
          margin-left: 0;
          margin-right: 0;
        }
      }

      .bottom {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 28px;
        margin-top: 20px;

        .social-link {
          display: flex;
          align-items: center;
          gap: 18px;

          .el-link {
            margin-left: 0;
          }

          .el-image {
            width: 28px;
            height: 28px;
          }
        }
      }
    }

    .footer-right {
      display: flex;
      justify-content: flex-end;

      .el-image {
        height: 200px;
      }
    }
  }
}

@media (max-width: 768px) {
  .web-footer {
    .container {
      grid-template-columns: 1fr;
      gap: 18px;
      padding: 20px 12px;
      text-align: center;

      .footer-left {
        .el-image {
          height: 64px;
        }

        .el-text {
          font-size: 13px;
        }
      }

      .footer-center {
        padding: 0;

        :deep(.el-space) {
          justify-content: center;
          flex-wrap: wrap;
          row-gap: 8px;
        }

        .create-at {
          margin: 12px 0;
          font-size: 13px;
        }

        .filing {
          font-size: 13px;
          line-height: 1.5;
        }

        .bottom {
          flex-direction: column;
          gap: 12px;
          margin-top: 14px;

          .social-link {
            gap: 16px;
          }
        }
      }

      .footer-right {
        display: none;
      }
    }
  }
}
</style>
