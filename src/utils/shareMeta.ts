import type {Website} from "@/api/config";

interface ShareMetaOptions {
    title?: string;
    description?: string;
    image?: string;
    url?: string;
    type?: "website" | "article";
    siteName?: string;
}

const getSiteOrigin = () => {
    const configuredSiteUrl = import.meta.env.VITE_SITE_URL;
    if (configuredSiteUrl) {
        return configuredSiteUrl.replace(/\/$/, "");
    }

    if (typeof window !== "undefined" && window.location.origin) {
        return window.location.origin.replace(/\/$/, "");
    }

    return "https://9ztq.cn";
}

const SITE_ORIGIN = getSiteOrigin();
const DEFAULT_TITLE = "赵的个人博客";
const DEFAULT_DESCRIPTION = "个人博客记录生活，分享技术文章、新闻热点与日常灵感。";
const DEFAULT_IMAGE = `${SITE_ORIGIN}/image/webLogo.jpg`;

const resolveUrl = (value: string | undefined, fallback: string) => {
    if (!value) {
        return fallback;
    }

    try {
        return new URL(value, SITE_ORIGIN).href;
    } catch {
        return fallback;
    }
}

const currentSharePath = () => {
    if (typeof window === "undefined") {
        return "/";
    }

    const url = new URL(window.location.href);
    url.hash = "";
    url.searchParams.delete("wxdebug");
    return `${url.pathname}${url.search}`;
}

const setMeta = (attr: "name" | "property" | "itemprop", key: string, content: string) => {
    let meta = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);

    if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attr, key);
        document.head.appendChild(meta);
    }

    meta.setAttribute("content", content);
}

const setCanonical = (url: string) => {
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", "canonical");
        document.head.appendChild(link);
    }

    link.setAttribute("href", url);
}

export const updateShareMeta = (options: ShareMetaOptions = {}) => {
    const title = options.title || DEFAULT_TITLE;
    const description = options.description || DEFAULT_DESCRIPTION;
    const image = resolveUrl(options.image, DEFAULT_IMAGE);
    const url = resolveUrl(
        options.url || currentSharePath(),
        `${SITE_ORIGIN}/`
    );
    const type = options.type || "website";
    const siteName = options.siteName || DEFAULT_TITLE;

    document.title = title;
    setCanonical(url);

    setMeta("name", "description", description);
    setMeta("property", "og:type", type);
    setMeta("property", "og:site_name", siteName);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", image);
    setMeta("property", "og:image:secure_url", image);
    setMeta("property", "og:image:alt", title);
    setMeta("name", "twitter:card", "summary");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", image);
    setMeta("itemprop", "name", title);
    setMeta("itemprop", "description", description);
    setMeta("itemprop", "image", image);
}

export const updateWebsiteShareMeta = (website: Partial<Website>) => {
    updateShareMeta({
        title: website.title || DEFAULT_TITLE,
        description: website.description || DEFAULT_DESCRIPTION,
        image: website.logo || website.full_logo || DEFAULT_IMAGE,
        siteName: website.title || DEFAULT_TITLE,
        type: "website",
    });
}
