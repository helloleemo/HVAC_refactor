import type {
    AiTrainingFlagTypes,
    DataTypeTypes,
    ProtocolTypeTypes,
    SourceTypeTypes,
    StatusTypes,
    TagTypeTypes,
    TranslationResponse,
} from "./shared";

export interface TagItem {
    id: string;
    tagType: TagTypeTypes;
    aiTraining: AiTrainingFlagTypes;
    displayName: string;
    unit: string;
    status: StatusTypes;
    createdAt: string;
    updatedAt: string;
}

export interface TagScheduledTaskSummary {
    id: string;
    taskName: string;
    cronExpression: string;
    status: StatusTypes;
}

export interface TagConnectionConfigSummary {
    id: string;
    configName: string;
    sourceType: SourceTypeTypes;
    protocolType: ProtocolTypeTypes;
    status: StatusTypes;
}

export interface TagDetail extends TagItem {
    scheduledTaskId: string;
    tagPath: string;
    formula: string;
    formulaTags: string;
    formulaTagLookup: Record<string, string> | null;
    metadata: string;
    translations: TranslationResponse[];
    scheduledTask: TagScheduledTaskSummary;
    connectionConfig: TagConnectionConfigSummary;
}

export interface TagBaseRequest {
    scheduledTaskId: string;
    tagPath: string;
    tagType: TagTypeTypes;
    formula: string;
    formulaTags: string;
    formulaTagLookup: Record<string, string> | null;
    metadata: string;
    unit: string;
    aiTraining: AiTrainingFlagTypes;
    status: StatusTypes;
    translations: TranslationResponse[];
}

export interface TagAddRequest extends TagBaseRequest {
    equipmentId: string;
}

export interface TagUpdateRequest extends TagBaseRequest { }

export interface TagValueLatestRequest {
    tagIds: string[];
}

export interface TagValueRecord {
    dataType: DataTypeTypes;
    numericValue: number | null;
    stringValue: string | null;
    arrayValue: string | null;
    unit: string;
    time: string;
    dataTagId?: string;
}

export interface TagValueLatestResponseItem extends TagValueRecord {
    dataTagId: string;
}

export interface TagValueRangeRequest extends TagValueLatestRequest {
    startTime: string;
    endTime: string;
}

export interface TagValueRangeResponseItem {
    dataTagId: string;
    values: TagValueRecord[];
}

export interface TagFormulaTagValue {
    tag: string;
    value: number;
}

export interface TagValidateFormulaRequest {
    formula: string;
    formulaTags: TagFormulaTagValue[];
}


