
import { getBearerToken, buildApiUrl } from "./helpers";
import { API_ENDPOINTS } from "./apiEndpoint";
import { ApiError } from "./types";
import type { GetParams, PostParams, PutParams, DeleteParams, ApiResponse } from "./types";


// HEADERS
const createHeaders = (includeJsonContentType = true) => {
    const headers = new Headers();

    if (includeJsonContentType) {
        headers.append("Content-Type", "application/json");
    }

    const bearer = getBearerToken();
    if (bearer && bearer !== "") {
        headers.append("Authorization", `Bearer ${bearer}`);
    }

    // en-US, zh-TW, zh-CN, th-TH, ja-JP, vi-VN
    const language = localStorage.getItem("language") || "en-US";
    headers.append("Accept-Language", language);

    return headers;
}

// TOKEN REFRESH
type ApiErrorHandler = (error: ApiError) => void;
type ApiRefreshHandler = () => Promise<boolean>;

let globalApiErrorHandler: ApiErrorHandler | null = null;
let globalApiRefreshHandler: ApiRefreshHandler | null = null;
let refreshInFlight: Promise<boolean> | null = null;

const registerApiErrorHandler = (handler: ApiErrorHandler | null) => {
    globalApiErrorHandler = handler;
}

const registerApiRefreshHandler = (handler: ApiRefreshHandler | null) => {
    globalApiRefreshHandler = handler;
}

// endpoints that must never trigger a refresh (login has no token yet,
// and retrying the refresh endpoint itself would recurse forever)
const shouldSkipRefresh = (endpoint: string) => {
    return endpoint === API_ENDPOINTS.LOGIN || endpoint === API_ENDPOINTS.REFRESH_TOKEN;
}

const runRefreshOnce = async (): Promise<boolean> => {
    if (!globalApiRefreshHandler) {
        return false;
    }

    if (!refreshInFlight) {
        refreshInFlight = globalApiRefreshHandler().finally(() => {
            refreshInFlight = null;
        });
    }

    return refreshInFlight;
}

// runs the request, and on a 401 attempts a single token refresh before retrying once
const fetchWithAuthRetry = async (url: string, init: RequestInit, allowRefresh: boolean) => {
    const response = await fetch(url, init);

    if (response.status !== 401 || !allowRefresh || !globalApiRefreshHandler) {
        return response;
    }

    const refreshed = await runRefreshOnce();
    if (!refreshed) {
        return response;
    }

    return fetch(url, {
        ...init,
        headers: createHeaders(!(init.body instanceof FormData)),
    });
}

// RESPONSE HANDLER
const handleResponse = async<T>(res: Response) => {
    if (res.ok) {
        const response = await res.json() as ApiResponse<T>;

        if (!response.success) {
            const error = new ApiError(response.message || "An error occurred", res.status);
            globalApiErrorHandler?.(error);
            throw error;
        }

        return response.data;
    } else {
        const errorBody = await res.json().catch(() => null);
        const error = new ApiError(errorBody?.message || "An error occurred", res.status);
        globalApiErrorHandler?.(error);
        throw error;
    }
}


// GET
const GET = async<T>({ endpoint, query }: GetParams) => {
    const url = buildApiUrl(endpoint, query);
    const headers = createHeaders();
    const response = await fetchWithAuthRetry(url, {
        method: "GET",
        headers,
    }, !shouldSkipRefresh(endpoint));

    return handleResponse<T>(response);
}

// POST

const POST = async<T>({ endpoint, body, query }: PostParams) => {
    const url = buildApiUrl(endpoint, query);
    const isFormDataBody = body instanceof FormData;
    const headers = createHeaders(!isFormDataBody);

    const response = await fetchWithAuthRetry(url, {
        method: "POST",
        headers,
        body: body ? (isFormDataBody ? body : JSON.stringify(body)) : undefined,
    }, !shouldSkipRefresh(endpoint));

    return handleResponse<T>(response);
}

// PUT
const PUT = async<T>({ endpoint, body, query }: PutParams) => {
    const url = buildApiUrl(endpoint, query);
    const headers = createHeaders();

    const response = await fetchWithAuthRetry(url, {
        method: "PUT",
        headers,
        body: body ? JSON.stringify(body) : undefined,
    }, !shouldSkipRefresh(endpoint));

    return handleResponse<T>(response);
}

// DELETE
const DELETE = async<T>({ endpoint, query }: DeleteParams) => {
    const url = buildApiUrl(endpoint, query);
    const headers = createHeaders();

    const response = await fetchWithAuthRetry(url, {
        method: "DELETE",
        headers,
    }, !shouldSkipRefresh(endpoint));

    return handleResponse<T>(response);
}

export { GET, POST, PUT, DELETE, registerApiErrorHandler, registerApiRefreshHandler }