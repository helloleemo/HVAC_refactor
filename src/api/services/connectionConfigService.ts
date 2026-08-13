import { API_ENDPOINTS, DELETE, GET, POST, PUT } from "@/api/base"
import type { PaginationParams } from "@/api/base"
import type { ConnectionConfigDetail, ConnectionConfigItem, ConnectionConfigUpdateRequest, PaginationResponse } from "@/api/types"


export const connectionConfigService = {
    getList: async (query: PaginationParams) => {
        return GET<PaginationResponse<ConnectionConfigItem>>({
            endpoint: API_ENDPOINTS.CONNECTION_CONFIG_LIST,
            query: query,
        })
    },
    getById: async (id: string) => {
        return GET<ConnectionConfigDetail>({
            endpoint: `${API_ENDPOINTS.CONNECTION_CONFIG_ID(id)}`,
        })
    },
    update: async (id: string, data: Partial<ConnectionConfigUpdateRequest>) => {
        return PUT<void>({
            endpoint: `${API_ENDPOINTS.CONNECTION_CONFIG_ID(id)}`,
            body: data,
        })
    },
    delete: async (id: string) => {
        return DELETE<void>({
            endpoint: `${API_ENDPOINTS.CONNECTION_CONFIG_ID(id)}`,
        })
    },
    add: async (data: ConnectionConfigUpdateRequest) => {
        return POST<void>({
            endpoint: `${API_ENDPOINTS.CONNECTION_CONFIG}`,
            body: data,
        })
    }
}