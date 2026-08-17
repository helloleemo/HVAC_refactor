import { createContext, useCallback, useEffect, useState, type ReactNode } from "react";
import { authService } from "@/api/services/authService";
import { registerApiErrorHandler, registerApiRefreshHandler } from "@/api/base";
import type { ApiError } from "@/api/base";
import type { LoginResponse } from "@/api/types/auth";
import PATHS from "@/routes/paths";

const STORAGE_KEYS = {
    accessToken: "accessToken",
    refreshToken: "refreshToken",
    tokenType: "tokenType",
    userName: "userName",
} as const;

type AuthContextType = {
    accessToken: string | null;
    refreshToken: string | null;
    userName: string | null;
    isAuthenticated: boolean;
    login: (session: LoginResponse) => void;
    logout: () => Promise<void>;
    refreshAccessToken: () => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | null>(null);

const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [accessToken, setAccessToken] = useState<string | null>(
        () => localStorage.getItem(STORAGE_KEYS.accessToken),
    );
    const [refreshTokenValue, setRefreshTokenValue] = useState<string | null>(
        () => localStorage.getItem(STORAGE_KEYS.refreshToken),
    );
    const [userName, setUserName] = useState<string | null>(
        () => localStorage.getItem(STORAGE_KEYS.userName),
    );

    const login = useCallback((session: LoginResponse) => {
        localStorage.setItem(STORAGE_KEYS.accessToken, session.accessToken);
        localStorage.setItem(STORAGE_KEYS.refreshToken, session.refreshToken);
        localStorage.setItem(STORAGE_KEYS.tokenType, session.tokenType);
        localStorage.setItem(STORAGE_KEYS.userName, session.userName);

        setAccessToken(session.accessToken);
        setRefreshTokenValue(session.refreshToken);
        setUserName(session.userName);
    }, []);

    const clearSession = useCallback(() => {
        localStorage.removeItem(STORAGE_KEYS.accessToken);
        localStorage.removeItem(STORAGE_KEYS.refreshToken);
        localStorage.removeItem(STORAGE_KEYS.tokenType);
        localStorage.removeItem(STORAGE_KEYS.userName);

        setAccessToken(null);
        setRefreshTokenValue(null);
        setUserName(null);
    }, []);

    const logout = useCallback(async () => {
        try {
            await authService.logout();
        } catch (err) {
            console.error("Logout error:", err);
        } finally {
            clearSession();
        }
    }, [clearSession]);

    const refreshAccessToken = useCallback(async (): Promise<boolean> => {
        if (!refreshTokenValue) {
            return false;
        }

        try {
            const data = await authService.refreshToken(refreshTokenValue);

            localStorage.setItem(STORAGE_KEYS.accessToken, data.accessToken);
            setAccessToken(data.accessToken);

            if (data.refreshToken) {
                localStorage.setItem(STORAGE_KEYS.refreshToken, data.refreshToken);
                setRefreshTokenValue(data.refreshToken);
            }

            return true;
        } catch (err) {
            console.error("Refresh token error:", err);
            clearSession();
            return false;
        }
    }, [refreshTokenValue, clearSession]);

    useEffect(() => {
        registerApiRefreshHandler(refreshAccessToken);
        return () => registerApiRefreshHandler(null);
    }, [refreshAccessToken]);

    useEffect(() => {
        registerApiErrorHandler((error: ApiError) => {
            if (error.status !== 401) {
                return;
            }

            clearSession();

            if (window.location.pathname !== PATHS.login) {
                window.location.assign(PATHS.login);
            }
        });

        return () => registerApiErrorHandler(null);
    }, [clearSession]);

    return (
        <AuthContext.Provider
            value={{
                accessToken,
                refreshToken: refreshTokenValue,
                userName,
                isAuthenticated: !!accessToken,
                login,
                logout,
                refreshAccessToken,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export { AuthContext, AuthProvider };
export type { AuthContextType };
