export interface VtscadaTagListRequest {
    page: number;
    pageSize: number;
    connectionConfigId: string;
}
export interface VtscadaTagListItem {
    name: string;
    description: string;
    type: string;
}

export interface VtscadaValueRequest {
    connectionConfigId: string;
    tags: string[];
}

export interface VtscadaValueItem {
    tagName: string;
    timestamp: string;
    value: string;
    message: string;
}

export interface VtscadaHistoryRequest {
    page: number;
    pageSize: number;
    connectionConfigId: string;
    tag: string;
    startTime: string;
    endTime: string;
}

export interface VtscadaHistoryValueItem {
    timestamp: string;
    value: string;
}

export interface VtscadaHistoryData {
    total: number;
    totalPage: number;
    currentPage: number;
    pageSize: number;
    items: VtscadaHistoryValueItem[];
}