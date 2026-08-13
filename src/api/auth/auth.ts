import { API_ENDPOINTS, API_URLS, GET, POST, type ApiResponse, } from "../base"
import type { LoginRequest, LoginResponse } from "../types/auth"


export const loginService = {
    login: async ({ username, password }: LoginRequest) => {
        return POST<LoginResponse>(
            API_URLS.BASE_URL,
            API_ENDPOINTS.LOGIN,
            {
                username,
                password,
            }
        )
    },
    refresh: async (refreshToken: string) => {
        return POST<LoginResponse>(
            API_URLS.BASE_URL,
            API_ENDPOINTS.REFRESH,
            {
                refreshToken,
            }
        )
    },
    logout: async () => {
        return GET<ApiResponse>(
            API_URLS.BASE_URL,
            API_ENDPOINTS.LOGOUT
        )
    }
}