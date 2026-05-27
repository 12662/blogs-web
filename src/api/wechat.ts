import type {ApiResponse} from "@/utils/request";
import service from "@/utils/request";

export interface WechatJSConfig {
    appId: string;
    timestamp: number;
    nonceStr: string;
    signature: string;
}

export const getWechatJSConfig = (url: string): Promise<ApiResponse<WechatJSConfig>> => {
    return service({
        url: '/wechat/js-config',
        method: 'get',
        params: {url},
    });
}
