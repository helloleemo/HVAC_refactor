



// login
export interface LoginRequest {
    username: string;
    password: string;
}

export interface RefreshTokenRequest {
    refreshToken: string;
}

export interface RefreshTokenResponse {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
}

export interface LoginResponse {
    code: string;
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    userName: string;
}

export interface AuthSession {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    userName: string;
}

