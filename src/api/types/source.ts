import type { scheduledTask } from './schedule';
import type { ApiAuthType, protocolType, sourceType, status } from './shared';


export interface connectionConfig {
    id: string;
    configName: string;
    sourceType: sourceType;
    protocolType: protocolType;
    status: status;
}

// connection config list item
export interface connectionConfigListItem {
    id: string;
    refId: string;
    configName: string;
    sourceType: sourceType;
    protocolType: protocolType;
    configParams: string;
    status: status;
    createdAt: string;
    updatedAt: string;
    scheduledTask: Omit<scheduledTask, 'id'>[];
}


// connection config info response(opcua, api)
export interface connectionConfigInfo {
    id: string;
    refId?: string;
    configName: string;
    sourceType: sourceType;
    protocolType: protocolType;
    configParams: string;
    status: status;
    createdAt: string;
    updatedAt: string;
    scheduledTask: scheduledTask[];
}

export type connectionConfigInfoOpcuaResponse = connectionConfigInfo & opUaConfigParams;
export type connectionConfigInfoApiResponse = connectionConfigInfo & apiConfigParams;

// edit
export type editConnectionConfigPayload = Partial<connectionConfigInfo> & Partial<opUaConfigParams> & Partial<apiConfigParams>;


// create
export type createConnectionConfigPayload = Omit<connectionConfigInfo, 'id' | 'createdAt' | 'updatedAt'> & Partial<opUaConfigParams> & Partial<apiConfigParams>;



type opUaConfigParams = {
    opcUaBaseUrl: string;
    opcUaUsername?: string;
    opcUaPassword?: string;
    opcUaDescription?: string;
}
type apiConfigParams = {
    apiName: string;
    apiBaseUrl: string;
    apiRealm?: string;
    apiPath?: string;
    apiAuthType?: ApiAuthType;
    apiUsername?: string;
    apiPassword?: string;
    apiKey?: string;
    apiTimeoutSeconds: number;
    apiDescription?: string;
}







