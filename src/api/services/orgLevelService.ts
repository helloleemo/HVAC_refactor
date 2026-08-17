import { API_ENDPOINTS, DELETE, GET, POST, PUT } from "@/api/base"
import type { PaginationParams } from "@/api/base"
import type {
    OrgLevelAddRequest,
    OrgLevelDetail,
    OrgLevelItem,
    OrgLevelUpdateRequest,
    OrgTypeItem,
} from "@/api/types/orgLevel"
import type { PaginationResponse } from "@/api/types"

export const orgLevelService = {
    getList: async (query?: { parent_id?: string }) => {
        return GET<OrgLevelItem[]>({
            endpoint: API_ENDPOINTS.ORG_LEVEL_LIST,
            query: query,
        })
    },
    getById: async (id: string, query: { i18n: boolean }) => {
        return GET<OrgLevelDetail>({
            endpoint: `${API_ENDPOINTS.ORG_LEVEL_ID(id)}`,
            query: query,
        })
    },
    update: async (id: string, data: Partial<OrgLevelUpdateRequest>) => {
        return PUT<void>({
            endpoint: `${API_ENDPOINTS.ORG_LEVEL_ID(id)}`,
            body: data,
        })
    },
    delete: async (id: string) => {
        return DELETE<void>({
            endpoint: `${API_ENDPOINTS.ORG_LEVEL_ID(id)}`,
        })
    },
    add: async (data: OrgLevelAddRequest) => {
        return POST<string>({
            endpoint: `${API_ENDPOINTS.ORG_LEVEL}`,
            body: data,
        })
    },
    getTypes: async () => {
        return GET<OrgTypeItem[]>({
            endpoint: API_ENDPOINTS.ORG_TYPE_LIST,
        })
    }
}