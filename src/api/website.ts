import type {ApiResponse} from "@/utils/request";
import service from "@/utils/request";
import type {Website} from "@/api/config";

export const websiteInfo = (): Promise<ApiResponse<Website>> => {
    return service({
        url: '/website/info',
        method: 'get',
    })
}

export const websiteCarousel = (): Promise<ApiResponse<string[]>> => {
    return service({
        url: '/website/carousel',
        method: 'get',
    })
}

export interface WebsiteNewsRequest {
    source: string;
}

export interface HotItem {
    index: number;
    title: string;
    description: string;
    image: string;
    popularity: string;
    url: string;
}

export interface HotSearchData {
    source: string;
    update_time: string;
    hot_list: HotItem[];
}

interface ZhihuFallbackItem {
    index?: number | string;
    title?: string;
    hot?: string;
    url?: string;
    link?: string;
    href?: string;
    mobilUrl?: string;
    mobileUrl?: string;
    desc?: string;
    description?: string;
}

interface ZhihuFallbackResponse {
    success?: boolean;
    title?: string;
    update_time?: string;
    data?: ZhihuFallbackItem[];
}

const ZHIHU_FALLBACK_URL = 'https://api-v2.cenguigui.cn/api/juhe/hotlist.php?type=zhihu';

const hasNews = (data?: HotSearchData) => {
    return Array.isArray(data?.hot_list) && data.hot_list.length > 0;
}

const backendWebsiteNews = (data: WebsiteNewsRequest): Promise<ApiResponse<HotSearchData>> => {
    return service({
        url: '/website/news',
        method: 'get',
        params: data,
    })
}

const fetchBackendNewsSilently = async (data: WebsiteNewsRequest): Promise<ApiResponse<HotSearchData> | undefined> => {
    try {
        const params = new URLSearchParams({source: data.source});
        const response = await fetch(`${import.meta.env.VITE_BASE_API}/website/news?${params.toString()}`, {
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
            },
        });
        return await response.json() as ApiResponse<HotSearchData>;
    } catch {
        return undefined;
    }
}

const fetchZhihuFallbackNews = async (): Promise<ApiResponse<HotSearchData>> => {
    const response = await fetch(ZHIHU_FALLBACK_URL);
    const result = await response.json() as ZhihuFallbackResponse;
    const hotList = (result.data || [])
        .filter(item => item.title && (item.url || item.link || item.href || item.mobileUrl || item.mobilUrl))
        .map((item, index) => ({
            index: Number(item.index) || index + 1,
            title: item.title || '',
            description: item.description || item.desc || '',
            image: '',
            popularity: item.hot || '',
            url: item.url || item.link || item.href || item.mobileUrl || item.mobilUrl || '',
        }));

    if ((result.success === false) || hotList.length === 0) {
        return {
            code: 1,
            msg: '知乎热榜暂无数据',
            data: {
                source: '知乎热榜',
                update_time: '',
                hot_list: [],
            },
        };
    }

    return {
        code: 0,
        msg: 'success',
        data: {
            source: result.title || '知乎热榜',
            update_time: result.update_time || '',
            hot_list: hotList,
        },
    };
}

export const websiteNews = async (data: WebsiteNewsRequest): Promise<ApiResponse<HotSearchData>> => {
    if (data.source !== 'zhihu') {
        return backendWebsiteNews(data);
    }

    const backendResult = await fetchBackendNewsSilently(data);
    if (backendResult?.code === 0 && hasNews(backendResult.data)) {
        return backendResult;
    }

    try {
        return await fetchZhihuFallbackNews();
    } catch {
        return {
            code: 1,
            msg: '知乎热榜暂无数据',
            data: {
                source: '知乎热榜',
                update_time: '',
                hot_list: [],
            },
        };
    }
}

export interface WebsiteCalendarResponse {
    date: string;
    lunar_date: string;
    ganzhi: string;
    zodiac: string;
    day_of_year: string;
    solar_term: string;
    auspicious: string;
    inauspicious: string;
}

export const websiteCalendar = (): Promise<ApiResponse<WebsiteCalendarResponse>> => {
    return service({
        url: '/website/calendar',
        method: 'get',
    })
}

export interface FooterLink {
    title: string;
    link: string;
}

export const websiteFooterLink = (): Promise<ApiResponse<FooterLink[]>> => {
    return service({
        url: '/website/footerLink',
        method: 'get',
    })
}

export interface WebsiteCarouselOperation {
    url: string
}

export const websiteAddCarousel = (data: WebsiteCarouselOperation): Promise<ApiResponse<undefined>> => {
    return service({
        url: '/website/addCarousel',
        method: 'post',
        data: data,
    })
}

export const websiteCancelCarousel = (data: WebsiteCarouselOperation): Promise<ApiResponse<undefined>> => {
    return service({
        url: '/website/cancelCarousel',
        method: 'put',
        data: data,
    })
}

export const websiteCreateFooterLink = (data: FooterLink): Promise<ApiResponse<undefined>> => {
    return service({
        url: '/website/createFooterLink',
        method: 'post',
        data: data,
    })
}

export const websiteDeleteFooterLink = (data: FooterLink): Promise<ApiResponse<undefined>> => {
    return service({
        url: '/website/deleteFooterLink',
        method: 'delete',
        data: data,
    })
}
