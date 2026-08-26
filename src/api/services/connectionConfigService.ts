import { API_ENDPOINTS, DELETE, GET, POST, PUT } from "@/api/base"
import type { PaginationParams } from "@/api/base"
import type { OPCUAConnectionConfigDetail, APIConnectionConfigDetail, ConnectionConfigItem, PaginationResponse, OPCUAConnectionConfigAddRequest, APIConnectionConfigAddRequest, OPCUAConnectionConfigUpdateRequest, APIConnectionConfigUpdateRequest } from "@/api/types"


export const connectionConfigService = {
    getList: async (query?: { page?: number; pageSize?: number; configName?: string; sourceType?: number; protocolType?: number }) => {
        return GET<PaginationResponse<ConnectionConfigItem>>({
            endpoint: API_ENDPOINTS.CONNECTION_CONFIG_LIST,
            query: query,
        })
    },
    getById: async (id: string) => {
        return GET<OPCUAConnectionConfigDetail | APIConnectionConfigDetail>({
            endpoint: `${API_ENDPOINTS.CONNECTION_CONFIG_ID(id)}`,
        })
    },
    update: async (id: string, data: Partial<OPCUAConnectionConfigUpdateRequest | APIConnectionConfigUpdateRequest>) => {
        const protocol = data.protocolType;
        return PUT<void>({
            endpoint: `${API_ENDPOINTS.CONNECTION_CONFIG_ID(id)}`,
            body: {
                $protocol: protocol,
                ...data,
            },
        })
    },
    delete: async (id: string) => {
        return DELETE<void>({
            endpoint: `${API_ENDPOINTS.CONNECTION_CONFIG_ID(id)}`,
        })
    },
    // protocolType 協定類型: 0:None, 1:API, 2:ODBC, 3:ModbusTCP, 4:ModbusRTU, 5:OPC-UA, 6:OPC-DA, 7:MQTT
    add: async (data: Partial<OPCUAConnectionConfigAddRequest | APIConnectionConfigAddRequest>, protocol: number) => {
        return POST<void>({
            endpoint: `${API_ENDPOINTS.CONNECTION_CONFIG}`,
            body: {
                $protocol: protocol,
                ...data,
            },
        })
    }
}