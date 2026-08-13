import type { StatusTypes, ProtocolTypeTypes, SourceTypeTypes } from "./shared";

export interface ConnectionConfigScheduledTask {
    scheduledTaskId: string;
    taskName: string;
    cronExpression: string;
    status: StatusTypes;
}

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

export interface ConnectionConfigDetail extends ConnectionConfigItem {
    opcUaBaseUrl: string;
    opcUaUsername: string;
    opcUaPassword: string;
    opcUaDescription: string;
}

export interface ConnectionConfigUpdateRequest {
    configName: string;
    sourceType: SourceTypeTypes;
    protocolType: ProtocolTypeTypes;
    configParams: string;
    status: StatusTypes;
    opcUaBaseUrl: string;
    opcUaUsername: string;
    opcUaPassword: string;
    opcUaDescription: string;
}
