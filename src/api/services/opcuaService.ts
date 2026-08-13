import { API_ENDPOINTS, POST } from "@/api/base"
import type {
    OpcuaBrowseRequest,
    OpcuaBrowseResponse,
    OpcuaTestConnectionRequest,
    OpcuaValueRequest,
    OpcuaValueResponse,
    OpcuaWriteValueRequest,
} from "@/api/types/opcus"

export const opcuaService = {
    testConnection: async (body: OpcuaTestConnectionRequest) => {
        return POST<void>({
            endpoint: API_ENDPOINTS.OPCUA_TEST_CONNECTION,
            body: body,
        })
    },
    browse: async (body: OpcuaBrowseRequest) => {
        return POST<OpcuaBrowseResponse>({
            endpoint: API_ENDPOINTS.OPCUA_BROWSE,
            body: body,
        })
    },
    readValue: async (body: OpcuaValueRequest) => {
        return POST<OpcuaValueResponse>({
            endpoint: API_ENDPOINTS.OPCUA_VALUE,
            body: body,
        })
    },
    writeValue: async (body: OpcuaWriteValueRequest) => {
        return POST<void>({
            endpoint: API_ENDPOINTS.OPCUA_VALUE_WRITE,
            body: body,
        })
    },
}

