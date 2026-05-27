import {getWechatJSConfig} from "@/api/wechat";

interface WechatShareOptions {
    title: string;
    desc: string;
    link?: string;
    imgUrl?: string;
}

type WechatCallback = (result: unknown) => void;

interface WechatSharePayload {
    title: string;
    desc?: string;
    link: string;
    imgUrl: string;
    success?: WechatCallback;
    fail?: WechatCallback;
    cancel?: WechatCallback;
    complete?: WechatCallback;
}

type WechatTimelineSharePayload = Omit<WechatSharePayload, "desc">;

interface WechatSDK {
    config: (options: {
        debug: boolean;
        appId: string;
        timestamp: number;
        nonceStr: string;
        signature: string;
        jsApiList: string[];
    }) => void;
    ready: (callback: () => void) => void;
    error?: (callback: (error: unknown) => void) => void;
    checkJsApi?: (options: {
        jsApiList: string[];
        success?: (result: unknown) => void;
        fail?: (error: unknown) => void;
    }) => void;
    updateAppMessageShareData?: (options: WechatSharePayload) => void;
    updateTimelineShareData?: (options: WechatTimelineSharePayload) => void;
    onMenuShareAppMessage?: (options: WechatSharePayload) => void;
    onMenuShareTimeline?: (options: WechatTimelineSharePayload) => void;
}

declare global {
    interface Window {
        wx?: WechatSDK;
    }
}

const WECHAT_JS_SDK_URL = "https://res.wx.qq.com/open/js/jweixin-1.6.0.js";

let sdkLoading: Promise<void> | null = null;

const isWechatBrowser = () => /MicroMessenger/i.test(window.navigator.userAgent);

const currentSignatureURL = () => window.location.href.split("#")[0];

const publicOrigin = () => {
    const configuredSiteUrl = import.meta.env.VITE_SITE_URL;
    return (configuredSiteUrl || window.location.origin).replace(/\/$/, "");
}

const isSameSiteURL = (url: URL) => {
    try {
        return url.host === window.location.host || url.host === new URL(publicOrigin()).host;
    } catch {
        return url.host === window.location.host;
    }
}

const currentShareURL = () => {
    const url = new URL(window.location.href);
    url.hash = "";
    url.searchParams.delete("wxdebug");

    if (isSameSiteURL(url)) {
        return new URL(`${url.pathname}${url.search}`, publicOrigin()).href;
    }

    return url.href;
}

const normalizeShareURL = (value: string) => {
    try {
        const url = new URL(value, window.location.origin);
        url.hash = "";
        url.searchParams.delete("wxdebug");

        if (isSameSiteURL(url)) {
            return new URL(`${url.pathname}${url.search}`, publicOrigin()).href;
        }

        return url.href;
    } catch {
        return currentShareURL();
    }
}

const isWechatDebugEnabled = () => false;

const resolvePublicURL = (value: string | undefined, fallback: string) => {
    const source = value || fallback;
    try {
        return new URL(source, window.location.origin).href;
    } catch {
        return new URL(fallback, window.location.origin).href;
    }
}

const loadWechatSDK = () => {
    if (window.wx) {
        return Promise.resolve();
    }

    if (!sdkLoading) {
        sdkLoading = new Promise((resolve, reject) => {
            const existing = document.querySelector<HTMLScriptElement>(`script[src="${WECHAT_JS_SDK_URL}"]`);
            if (existing) {
                existing.addEventListener("load", () => resolve(), {once: true});
                existing.addEventListener("error", () => reject(new Error("failed to load wechat js sdk")), {once: true});
                return;
            }

            const script = document.createElement("script");
            script.src = WECHAT_JS_SDK_URL;
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("failed to load wechat js sdk"));
            document.head.appendChild(script);
        });
    }

    return sdkLoading;
}

export const setupWechatArticleShare = async (options: WechatShareOptions) => {
    if (!isWechatBrowser()) {
        return;
    }

    const link = normalizeShareURL(options.link || currentShareURL());
    const imgUrl = resolvePublicURL(options.imgUrl, "/image/webLogo.jpg");
    const title = options.title || document.title;
    const desc = options.desc || title;

    try {
        await loadWechatSDK();
        const res = await getWechatJSConfig(currentSignatureURL());
        if (res.code !== 0 || !window.wx) {
            return;
        }

        window.wx.error?.((error) => {
            console.warn("wechat js sdk config failed", error);
        });

        window.wx.config({
            debug: isWechatDebugEnabled(),
            appId: res.data.appId,
            timestamp: res.data.timestamp,
            nonceStr: res.data.nonceStr,
            signature: res.data.signature,
            jsApiList: [
                "checkJsApi",
                "updateAppMessageShareData",
                "updateTimelineShareData",
                "onMenuShareAppMessage",
                "onMenuShareTimeline",
            ],
        });

        window.wx.ready(() => {
            if (isWechatDebugEnabled()) {
                window.wx?.checkJsApi?.({
                    jsApiList: ["updateAppMessageShareData", "updateTimelineShareData"],
                    success: (result) => console.log("wechat js api check success", result),
                    fail: (error) => console.warn("wechat js api check failed", error),
                });
            }
            const logFailure = (apiName: string) => (error: unknown) => {
                if (isWechatDebugEnabled()) {
                    console.warn(`wechat ${apiName} failed`, error);
                }
            };
            const friendPayload = {title, desc, link, imgUrl, fail: logFailure("updateAppMessageShareData")};
            const timelinePayload = {title, link, imgUrl, fail: logFailure("updateTimelineShareData")};
            window.wx?.updateAppMessageShareData?.(friendPayload);
            window.wx?.updateTimelineShareData?.(timelinePayload);
            window.wx?.onMenuShareAppMessage?.(friendPayload);
            window.wx?.onMenuShareTimeline?.(timelinePayload);
        });
    } catch (error) {
        console.warn("wechat share setup failed", error);
    }
}
