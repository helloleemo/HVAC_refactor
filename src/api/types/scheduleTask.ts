import type { AiTrainingFlagTypes, StatusTypes, TagTypeTypes } from "./shared";

export interface ScheduledTaskItem {
    connectionConfigId: string;
    taskName: string;
    cronExpression: string;
    status: StatusTypes;
    id: string;
    createdAt: string;
    updatedAt: string;
}

export interface ScheduledTaskTagItem {
    id: string;
    tagType: TagTypeTypes;
    aiTraining: AiTrainingFlagTypes;
    displayName: string;
    unit: string;
    status: StatusTypes;
    createdAt: string;
    updatedAt: string;
}

export interface ScheduledTaskAddRequest {
    connectionConfigId: string;
    taskName: string;
    cronExpression: string;
    status: StatusTypes;
}

export interface ScheduledTaskUpdateRequest extends ScheduledTaskAddRequest { }
