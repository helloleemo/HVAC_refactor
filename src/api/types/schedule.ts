import type { status } from "./shared";
import type { TagListItem } from "./tag";



// Get schedule whithin tag info
export interface scheduledTask {
    id: string;
    taskName: string;
    cronExpression: string;
    status: status;
}

// Get schedule list
export interface ScheduledTaskListItem {
    connectionConfigId: string;
    taskName: string;
    cronExpression: string;
    status: status;
    id: string;
    createdAt: string;
    updatedAt: string;
}

// Get task info (tags)
export type ScheduledTaskInfoIncludingTags = TagListItem;


// create schedule
export interface createScheduleDto {
    connectionConfigId?: string;
    taskName: string;
    cronExpression: string;
    status: status;
}

export type editScheduleDto = Partial<createScheduleDto>;