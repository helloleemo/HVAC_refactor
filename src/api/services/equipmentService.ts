import { API_ENDPOINTS, DELETE, GET, POST, PUT } from "@/api/base"
import type { PaginationParams } from "@/api/base"
import type { EquipmentItem, EquipmentUpdateRequest, EquipmentAddRequest } from "@/api/types/equipment"
import type { PaginationResponse } from "@/api/types"

export const equipmentService = {
    getList: async (query?: PaginationParams) => {
        return GET<PaginationResponse<EquipmentItem>>({
            endpoint: API_ENDPOINTS.EQUIPMENT_LIST,
            query: query,
        })
    },
    getById: async (id: string, query?: { i18n: boolean }) => {
        return GET<EquipmentItem>({
            endpoint: `${API_ENDPOINTS.EQUIPMENT_ID(id)}`,
            query: query,
        })
    },
    update: async (id: string, data: Partial<EquipmentUpdateRequest>) => {
        return PUT<void>({
            endpoint: `${API_ENDPOINTS.EQUIPMENT_ID(id)}`,
            body: data,
        })
    },
    delete: async (id: string) => {
        return DELETE<void>({
            endpoint: `${API_ENDPOINTS.EQUIPMENT_ID(id)}`,
        })
    },
    add: async (data: EquipmentAddRequest) => {
        return POST<string>({
            endpoint: `${API_ENDPOINTS.EQUIPMENT}`,
            body: data,
        })
    }

}