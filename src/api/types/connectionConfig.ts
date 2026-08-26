import type { StatusTypes, ProtocolTypeTypes, SourceTypeTypes } from "./shared";

export interface ConnectionConfigScheduledTask {
    scheduledTaskId: string;
    taskName: string;
    cronExpression: string;
    status: StatusTypes;
}

// shared item types
export interface ConnectionConfigItem {
    id: string;
    refId: string;
    configName: string;
    sourceType: SourceTypeTypes;
    protocolType: ProtocolTypeTypes;
    configParams: string;
    status: StatusTypes;
    createdAt: string;
    updatedAt: string;
    scheduledTask: ConnectionConfigScheduledTask[];
}

// Shared Add types
interface ConnectionConfigAddRequest {
    configName: string;
    sourceType: SourceTypeTypes;
    protocolType: ProtocolTypeTypes;
    configParams: string;
    status: StatusTypes;
}

// OPCUA details
interface OPCUADetail {
    "$protocol": 5;
    opcUaEndpointUrl: string;
    opcUaUsername: string;
    opcUaPassword: string;
    opcUaSecurityPolicy: number;
    opcUaApplicationName: string;
    opcUaSessionTimeoutMs: number;
    opcUaOperationTimeoutMs: number;
    opcUaAutoAcceptUntrusted: boolean;
    opcUaDescription: string;
}

// API details
interface APIDetail {
    "$protocol": 1;
    apiName: string;
    apiBaseUrl: string;
    apiRealm: string;
    apiPath: string;
    apiAuthType: number;
    apiUsername: string;
    apiPassword: string;
    apiKey: string;
    apiTimeoutSeconds: number;
    apiDescription: string;


}

// response types
export interface OPCUAConnectionConfigDetail extends ConnectionConfigItem, OPCUADetail { }
export interface APIConnectionConfigDetail extends ConnectionConfigItem, APIDetail { }

// Add
export interface OPCUAConnectionConfigAddRequest extends ConnectionConfigAddRequest, OPCUADetail { }
export interface APIConnectionConfigAddRequest extends ConnectionConfigAddRequest, APIDetail { }
// update
export interface OPCUAConnectionConfigUpdateRequest extends ConnectionConfigAddRequest, OPCUADetail { }
export interface APIConnectionConfigUpdateRequest extends ConnectionConfigAddRequest, APIDetail { }