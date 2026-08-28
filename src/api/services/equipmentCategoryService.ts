import { API_ENDPOINTS, DELETE, GET, POST, PUT } from "@/api/base"
// import type { PaginationParams } from "@/api/base"
import type {
    EquipmentCategory,
    EquipmentCategoryAddParameters,
    EquipmentCategoryAddRequest,
    EquipmentCategoryDetail,
    EquipmentCategoryUpdateParameters,
    EquipmentCategoryUpdateRequest,
} from "@/api/types"
import type { PaginationResponse } from "@/api/types"

export const equipmentCategoryService = {
    getList: async (query?: { page?: number; pageSize?: number; displayName?: string; categoryCode?: string; description?: string }) => {
        return GET<PaginationResponse<EquipmentCategory>>({
            endpoint: API_ENDPOINTS.EQUIPMENT_CATEGORY_LIST,
            query: query,
        })
    },
    getById: async (id: string, query: { i18n: boolean }) => {
        return GET<EquipmentCategoryDetail>({
            endpoint: `${API_ENDPOINTS.EQUIPMENT_CATEGORY_ID(id)}`,
            query: query,
        })
    },
    update: async (id: string, data: Partial<EquipmentCategoryUpdateRequest>) => {
        return PUT<void>({
            endpoint: `${API_ENDPOINTS.EQUIPMENT_CATEGORY_ID(id)}`,
            body: data,
        })
    },
    delete: async (id: string) => {
        return DELETE<void>({
            endpoint: `${API_ENDPOINTS.EQUIPMENT_CATEGORY_ID(id)}`,
        })
    },
    add: async (data: EquipmentCategoryAddRequest) => {
        return POST<string>({
            endpoint: `${API_ENDPOINTS.EQUIPMENT_CATEGORY}`,
            body: data,
        })
    },
    addParameters: async (data: EquipmentCategoryAddParameters) => {
        return POST<string>({
            endpoint: `${API_ENDPOINTS.EQUIPMENT_CATEGORY_PARAMS}`,
            body: data,
        })
    },
    updateParameters: async (id: string, data: Partial<EquipmentCategoryUpdateParameters>) => {
        return PUT<void>({
            endpoint: `${API_ENDPOINTS.EQUIPMENT_CATEGORY_PARAMS_ID(id)}`,
            body: data,
        })
    },
    deleteParameters: async (id: string) => {
        return DELETE<void>({
            endpoint: `${API_ENDPOINTS.EQUIPMENT_CATEGORY_PARAMS_ID(id)}`,
        })
    }
}