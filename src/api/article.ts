import type {Hit, PageInfo, PageResult} from "@/api/common";
import type {ApiResponse} from "@/utils/request";
import service from "@/utils/request";

export interface Article {
    created_at: string;
    updated_at: string;

    cover: string;
    title: string;
    keyword: string;
    category: string;
    tags: string[];
    abstract: string;
    content: string;

    views: number;
    comments: number;
    likes: number;

    rag_sync_status?: 'pending' | 'success' | 'failed' | 'untracked';
    rag_sync_error?: string;
    rag_chunk_count?: number;
    rag_content_hash?: string;
    rag_synced_at?: string;
}

export interface ArticleLikeRequest {
    article_id: string;
}

export const articleLike = (data: ArticleLikeRequest): Promise<ApiResponse<undefined>> => {
    return service({
        url: '/article/like',
        method: 'post',
        data: data
    })
}

export const articleIsLike = (data: ArticleLikeRequest): Promise<ApiResponse<boolean>> => {
    return service({
        url: '/article/isLike',
        method: 'get',
        params: data
    })
}

export const articleLikesList = (data: PageInfo): Promise<ApiResponse<PageResult<Hit<Article>>>> => {
    return service({
        url: '/article/likesList',
        method: 'get',
        params: data
    })
}

export interface ArticleCreateRequest {
    cover: string;
    title: string;
    category: string;
    tags: string[];
    abstract: string;
    content: string;
}

export const articleCreate = (data: ArticleCreateRequest): Promise<ApiResponse<undefined>> => {
    return service({
        url: '/article/create',
        method: 'post',
        data: data
    });
}

export interface ArticleDeleteRequest {
    ids: string[];
}

export const articleDelete = (data: ArticleDeleteRequest): Promise<ApiResponse<undefined>> => {
    return service({
        url: '/article/delete',
        method: 'delete',
        data: data
    });
}

export interface ArticleUpdateRequest {
    id: string;
    cover: string;
    title: string;
    category: string;
    tags: string[];
    abstract: string;
    content: string;
}

export const articleUpdate = (data: ArticleUpdateRequest): Promise<ApiResponse<undefined>> => {
    return service({
        url: '/article/update',
        method: 'put',
        data: data
    });
}

export interface ArticleListRequest extends PageInfo {
    title: string | null;
    category: string | null;
    abstract: string | null;
}

export const articleList = (data: ArticleListRequest): Promise<ApiResponse<PageResult<Hit<Article>>>> => {
    return service({
        url: '/article/list',
        method: 'get',
        params: data,
    });
}

// 管理员手动重试 RAG 同步。
// 前端页面渲染按钮时要配合用户角色判断，只允许管理员看到和调用。
export const articleSyncRetry = (id: string): Promise<ApiResponse<undefined>> => {
    return service({
        url: `/admin/articles/sync/${id}`,
        method: 'post',
    });
}

// 管理员手动清除某篇文章的 RAG 向量切片，不会删除原文章。
export const articleSyncClear = (id: string): Promise<ApiResponse<undefined>> => {
    return service({
        url: `/admin/articles/sync/${id}`,
        method: 'delete',
    });
}

export const articleInfoByID = (id: string): Promise<ApiResponse<Article>> => {
    return service({
        url: '/article/'+id,
        method: 'get',
    });
}

export interface ArticleSearchRequest extends PageInfo {
    query: string;
    category: string;
    tag: string;
    sort: string;
    order: string;
}

export const articleSearch = (data: ArticleSearchRequest): Promise<ApiResponse<PageResult<Hit<Article>>>> => {
    return service({
        url: '/article/search',
        method: 'get',
        params: data,
    });
}

export interface ArticleCategory {
    category: string;
    number: number;
}

export const articleCategory = (): Promise<ApiResponse<ArticleCategory[]>> => {
    return service({
        url: '/article/category',
        method: 'get',
    });
}

export interface ArticleTag {
    tag: string;
    number: number;
}

export const articleTags = (): Promise<ApiResponse<ArticleTag[]>> => {
    return service({
        url: '/article/tags',
        method: 'get',
    });
}
