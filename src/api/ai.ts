import type {ApiResponse} from "@/utils/request";
import service from "@/utils/request";

export interface AIChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export interface AIChatRequest {
    message: string;
    language: 'zh' | 'en';
    history: AIChatMessage[];
}

export interface AIArticleReference {
    id: string;
    title: string;
    url: string;
    abstract: string;
    category: string;
    tags: string[];
}

export interface AIChatResponse {
    answer: string;
    references: AIArticleReference[];
}

export const aiChat = (data: AIChatRequest): Promise<ApiResponse<AIChatResponse>> => {
    return service({
        url: '/ai/chat',
        method: 'post',
        data: data,
        timeout: 60000,
    });
}
