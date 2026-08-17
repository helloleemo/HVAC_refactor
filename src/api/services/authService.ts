
import { API_ENDPOINTS, GET, POST } from "@/api/base"
import type { LoginRequest, LoginResponse, RefreshTokenResponse } from "@/api/types"


export const authService = {
    login: async (credentials: LoginRequest) => {
        return POST<LoginResponse>({
            endpoint: API_ENDPOINTS.LOGIN,
            body: credentials,
        })
    },
    logout: async () => {
        return GET<void>({
            endpoint: API_ENDPOINTS.LOGOUT,
        })
    },
    refreshToken: async (refreshToken: string) => {
        return POST<RefreshTokenResponse>({
            endpoint: API_ENDPOINTS.REFRESH_TOKEN,
            body: {
                refreshToken: refreshToken,
            },
        })
    },
}