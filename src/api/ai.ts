import type {ApiResponse} from "@/utils/request";
import service from "@/utils/request";
import {useUserStore} from "@/stores/user";

export interface AIChatMessage {
    role: 'user' | 'assistant';
    content: string;
    model?: string;
}

export interface AIChatRequest {
    message: string;
    language: 'zh' | 'en';
    model?: string;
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
    sources: AIArticleReference[];
    model: string;
}

export interface AIChatStreamHandlers {
    onModel?: (model: string) => void;
    onSources?: (sources: AIArticleReference[]) => void;
    onDelta?: (content: string) => void;
    onDone?: () => void;
}

export interface AIQuickReplies {
    intro_reply: string;
    tech_stack_reply: string;
}

export interface AIChatModel {
    name: string;
    expire_at: string;
    current: boolean;
    show_in_chat: boolean;
}

export interface AIChatModels {
    current_model: string;
    embedding_model: string;
    models: AIChatModel[];
}

export interface AIModelList extends AIChatModels {
    total: number;
}

export interface AIModelInput {
    name: string;
    expire_at: string;
    show_in_chat: boolean;
}

export interface AIModelUpdate extends AIModelInput {
    old_name: string;
    old_expire_at: string;
}

export interface AIBulkCreateResult {
    created: number;
    skipped: string[];
    models: AIChatModel[];
}

export const aiChat = (data: AIChatRequest): Promise<ApiResponse<AIChatResponse>> => {
    return service({
        url: '/chat',
        method: 'post',
        data: data,
        timeout: 60000,
    });
}

// aiChatStream 调用后端 SSE 接口，让回答可以边生成边显示。
// 这里不用 axios，因为浏览器原生 fetch 更容易读取 text/event-stream 的增量数据。
export const aiChatStream = async (data: AIChatRequest, handlers: AIChatStreamHandlers = {}) => {
    const userStore = useUserStore();
    const baseURL = import.meta.env.VITE_BASE_API || '';
    const response = await fetch(`${baseURL}/chat/stream`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            'x-access-token': userStore.state.accessToken,
        },
        body: JSON.stringify(data),
    });

    if (!response.ok || !response.body) {
        throw new Error(`AI stream request failed: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let streamError: Error | null = null;

    const handleEvent = (rawEvent: string) => {
        const lines = rawEvent.split('\n');
        const event = lines.find(line => line.startsWith('event:'))?.replace(/^event:\s*/, '').trim() || 'message';
        const dataText = lines
            .filter(line => line.startsWith('data:'))
            .map(line => line.replace(/^data:\s?/, ''))
            .join('\n');
        if (!dataText) {
            return;
        }

        const payload = JSON.parse(dataText);
        if (event === 'model') {
            handlers.onModel?.(payload.model || '');
        } else if (event === 'sources') {
            handlers.onSources?.(payload as AIArticleReference[]);
        } else if (event === 'delta') {
            handlers.onDelta?.(payload.content || '');
        } else if (event === 'done') {
            handlers.onDone?.();
        } else if (event === 'error') {
            streamError = new Error(payload.message || 'AI stream failed');
        }
    };

    while (true) {
        const {value, done} = await reader.read();
        if (done) {
            break;
        }
        buffer += decoder.decode(value, {stream: true});
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';
        for (const event of events) {
            handleEvent(event.trim());
        }
        if (streamError) {
            throw streamError;
        }
    }
    if (buffer.trim()) {
        handleEvent(buffer.trim());
    }
    if (streamError) {
        throw streamError;
    }
}

export const getAIQuickReplies = (): Promise<ApiResponse<AIQuickReplies>> => {
    return service({
        url: '/chat/quick-replies',
        method: 'get',
    });
}

export const getAIChatModels = (): Promise<ApiResponse<AIChatModels>> => {
    return service({
        url: '/chat/models',
        method: 'get',
    });
}

export const getAIModelList = (): Promise<ApiResponse<AIModelList>> => {
    return service({
        url: '/ai/models',
        method: 'get',
    });
}

export const createAIModel = (data: AIModelInput): Promise<ApiResponse<undefined>> => {
    return service({
        url: '/ai/models',
        method: 'post',
        data,
    });
}

export const bulkCreateAIModels = (models: AIModelInput[]): Promise<ApiResponse<AIBulkCreateResult>> => {
    return service({
        url: '/ai/models/bulk',
        method: 'post',
        data: {models},
    });
}

export const updateAIModel = (data: AIModelUpdate): Promise<ApiResponse<undefined>> => {
    return service({
        url: '/ai/models',
        method: 'put',
        data,
    });
}

export const deleteAIModel = (data: Pick<AIModelInput, 'name' | 'expire_at'>): Promise<ApiResponse<undefined>> => {
    return service({
        url: '/ai/models',
        method: 'delete',
        data,
    });
}

export const updateCurrentAIModel = (model: string): Promise<ApiResponse<undefined>> => {
    return service({
        url: '/ai/current-model',
        method: 'put',
        data: {model},
    });
}

export const updateAdminCurrentAIModel = (model: string): Promise<ApiResponse<undefined>> => {
    return service({
        url: '/ai/models/current',
        method: 'put',
        data: {model},
    });
}
