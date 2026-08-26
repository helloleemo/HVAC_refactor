import { API_ENDPOINTS, DELETE, GET, POST, PUT } from "@/api/base"
import type { PaginationParams } from "@/api/base"
import type {
    ScheduledTaskAddRequest,
    ScheduledTaskItem,
    ScheduledTaskTagItem,
    ScheduledTaskUpdateRequest,
} from "@/api/types/scheduleTask"

export const scheduleTaskService = {
    getList: async (query?: { taskName?: string }) => {
        return GET<ScheduledTaskItem[]>({
            endpoint: API_ENDPOINTS.SCHEDULED_TASK_LIST,
            query: query,
        })
    },
    getTaskTags: async (query: { id: string } & PaginationParams) => {
        return GET<ScheduledTaskTagItem[]>({
            endpoint: API_ENDPOINTS.SCHEDULED_TASK_TAGS,
            query: query,
        })
    },
    add: async (data: ScheduledTaskAddRequest) => {
        return POST<string>({
            endpoint: API_ENDPOINTS.SCHEDULED_TASK,
            body: data,
        })
    },
    update: async (id: string, data: Partial<ScheduledTaskUpdateRequest>) => {
        return PUT<void>({
            endpoint: `${API_ENDPOINTS.SCHEDULED_TASK_ID(id)}`,
            body: data,
        })
    },
    delete: async (id: string) => {
        return DELETE<void>({
            endpoint: `${API_ENDPOINTS.SCHEDULED_TASK_ID(id)}`,
        })
    }
}