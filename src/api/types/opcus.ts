import type { DataTypeTypes } from "@/api/types/shared";

export interface OpcuaTestConnectionRequest {
    connectionString: string;
    account: string;
    password: string;
}

export interface OpcuaBrowseRequest {
    connectionConfigId: string;
    nodeId: string;
}

export interface OpcuaBrowseResponse {
    nodeId: string;
    browseName: string;
    displayName: string;
    nodeClass: string;
    hasChildren: boolean;
}

export interface OpcuaValueRequest extends OpcuaBrowseRequest { }

export interface OpcuaValueResponse {
    value: string;
    dataType: DataTypeTypes;
    sourceTimestamp: string;
    serverTimestamp: string;
}

export interface OpcuaWriteValueRequest extends OpcuaBrowseRequest {
    value: string;
}