
import { API_ENDPOINTS, GET, POST } from "@/api/base"
import type { PaginationParams } from "@/api/base/types"
import type { LoginRequest, LoginResponse, RefreshTokenRequest } from "@/api/types"


export const authService = {
    login: async (credentials: LoginRequest, query: PaginationParams) => {
        return POST<LoginResponse>({
            endpoint: API_ENDPOINTS.LOGIN,
            body: credentials,
            query: query,
        })
    },
    logout: async () => {
        return GET<void>({
            endpoint: API_ENDPOINTS.LOGOUT,
        })
    },
    refreshToken: async (refreshToken: string) => {
        return POST<RefreshTokenRequest>({
            endpoint: API_ENDPOINTS.REFRESH_TOKEN,
            body: {
                refreshToken: refreshToken,
            },
        })
    },
}