import { API_ENDPOINTS, DELETE, GET, POST, PUT } from "@/api/base"
import type { PaginationParams } from "@/api/base"
import type {
    TagAddRequest,
    TagDetail,
    TagItem,
    TagUpdateRequest,
    TagValidateFormulaRequest,
    TagValueLatestRequest,
    TagValueLatestResponseItem,
    TagValueRangeRequest,
    TagValueRangeResponseItem,
} from "@/api/types/tag"
import type { PaginationResponse, TagTypeTypes } from "@/api/types"

export const tagService = {
    // Tag 類型: 1:必要參數,2:非必要參數,9:由其他Tag公式計算(Formula), 10:輸出參數
    getList: async (query?: { tagIds?: string[], tagType?: TagTypeTypes, aiTraining?: number, displayName?: string, unit?: string, sortBy?: string, isAscending?: boolean, page?: number, pageSize?: number }) => {
        return GET<PaginationResponse<TagItem>>({
            endpoint: API_ENDPOINTS.TAG_LIST,
            query: query,
        })
    },
    getById: async (id: string, query: { i18n: boolean }) => {
        return GET<TagDetail>({
            endpoint: `${API_ENDPOINTS.TAG_ID(id)}`,
            query: query,
        })
    },
    update: async (id: string, data: Partial<TagUpdateRequest>) => {
        return PUT<void>({
            endpoint: `${API_ENDPOINTS.TAG_ID(id)}`,
            body: data,
        })
    },
    delete: async (id: string) => {
        return DELETE<void>({
            endpoint: `${API_ENDPOINTS.TAG_ID(id)}`,
        })
    },
    getLatestValue: async (data: TagValueLatestRequest) => {
        return POST<TagValueLatestResponseItem[]>({
            endpoint: API_ENDPOINTS.TAG_VALUE_LATEST,
            body: data,
        })
    },
    getValueRange: async (data: TagValueRangeRequest) => {
        return POST<TagValueRangeResponseItem[]>({
            endpoint: API_ENDPOINTS.TAG_VALUE_RANGE,
            body: data,
        })
    },
    add: async (data: TagAddRequest) => {
        return POST<void>({
            endpoint: API_ENDPOINTS.TAG,
            body: data,
        })
    },
    validateFormula: async (data: TagValidateFormulaRequest) => {
        return POST<string>({
            endpoint: API_ENDPOINTS.TAG_VALIDATE_FORMULA,
            body: data,
        })
    }
}