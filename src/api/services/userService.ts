import { API_ENDPOINTS, DELETE, GET, POST, PUT } from "@/api/base"
import type { PaginationParams } from "@/api/base"
import type {
    UserCreateRequest,
    UserDetail,
    // UserItem,
    UserListResponse,
    UserOrgLevelItem,
    UserPermissionItem,
    UserProfileUpdateRequest,
    UserRolePermissionItem,
    UserUpdateRequest,
} from "@/api/types/user"

export const userService = {
    getList: async (query: { orgLevelDepth: number } & PaginationParams) => {
        return GET<UserListResponse>({
            endpoint: API_ENDPOINTS.USERS_LIST,
            query: query,
        })
    },
    getById: async (id: string) => {
        return GET<UserDetail>({
            endpoint: `${API_ENDPOINTS.USERS_ID(id)}`,
        })
    },
    update: async (id: string, data: Partial<UserUpdateRequest>) => {
        return PUT<void>({
            endpoint: `${API_ENDPOINTS.USERS_ID(id)}`,
            body: data,
        })
    },
    delete: async (id: string) => {
        return DELETE<string>({
            endpoint: `${API_ENDPOINTS.USERS_ID(id)}`,
        })
    },
    getOrgLevelList: async (depth: number) => {
        return GET<UserOrgLevelItem[]>({
            endpoint: `${API_ENDPOINTS.USERS_ORG_LEVEL_LIST_DEPTH(depth)}`,
        })
    },
    getPermissions: async () => {
        return GET<UserPermissionItem[]>({
            endpoint: API_ENDPOINTS.USERS_PERMISSIONS,
        })
    },
    getRolePermissions: async (role: number) => {
        return GET<UserRolePermissionItem[]>({
            endpoint: `${API_ENDPOINTS.USERS_PERMISSIONS_ROLE(role)}`,
        })
    },
    add: async (data: UserCreateRequest) => {
        return POST<string>({
            endpoint: API_ENDPOINTS.USERS,
            body: data,
        })
    },
    updateProfile: async (data: UserProfileUpdateRequest) => {
        return PUT<void>({
            endpoint: API_ENDPOINTS.USERS,
            body: data,
        })
    }
}