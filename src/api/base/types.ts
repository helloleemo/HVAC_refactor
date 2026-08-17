// API Response Structure
interface ApiResponse<T> {
    success: boolean;
    message: string;
    statusCode: string;
    data: T;
}

// API Error
class ApiError extends Error {
    status?: number;

    constructor(message: string, status?: number) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

// API Methods Parameters
interface GetParams {
    endpoint: string;
    query?: Record<string, any>;
}

interface PutParams {
    endpoint: string;
    body?: Record<string, any>;
    query?: Record<string, any>;
}

interface PostParams {
    endpoint: string;
    body?: Record<string, any> | FormData;
    query?: Record<string, any>;
}

interface DeleteParams {
    endpoint: string;
    query?: Record<string, any>;
}


interface PaginationParams {
    page: number;
    pageSize: number;
}

export type { ApiResponse, GetParams, PutParams, PostParams, DeleteParams, PaginationParams };
export { ApiError };