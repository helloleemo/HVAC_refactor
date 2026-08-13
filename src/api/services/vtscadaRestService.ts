
import { API_ENDPOINTS, POST } from "@/api/base"
import type {
    VtscadaHistoryData,
    VtscadaHistoryRequest,
    VtscadaTagListItem,
    VtscadaTagListRequest,
    VtscadaValueItem,
    VtscadaValueRequest,
} from "@/api/types/vtscadaRest"

export const vtscadaService = {
    getTagList: async (data: VtscadaTagListRequest) => {
        return POST<VtscadaTagListItem[]>({
            endpoint: API_ENDPOINTS.VTSCADA_REST_TAGS,
            body: data,
        })
    },
    getValue: async (data: VtscadaValueRequest) => {
        return POST<VtscadaValueItem[]>({
            endpoint: API_ENDPOINTS.VTSCADA_REST_VALUE,
            body: data,
        })
    },
    getHistory: async (data: VtscadaHistoryRequest) => {
        return POST<VtscadaHistoryData>({
            endpoint: API_ENDPOINTS.VTSCADA_REST_HISTORY,
            body: data,
        })
    }
}