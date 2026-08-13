



// login
export interface LoginRequest {
    username: string;
    password: string;
}

export interface LoginResponse {
    code: string;
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    userName: string;
}