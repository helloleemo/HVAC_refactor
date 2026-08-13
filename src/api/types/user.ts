import type { StatusTypes } from "./shared";

export interface UserItem {
    username: string;
    email: string;
    role: number;
    orgLevelDepth: number;
    status: StatusTypes;
    id: string;
    createdAt: string;
    updatedAt: string;
}

export interface UserDetail extends UserItem {
    userOrgLevelIds: string[];
}

export interface UserUpdateRequest {
    username: string;
    email: string;
    role: number;
    orgLevelDepth: number;
    status: StatusTypes;
    password?: string;
    confirmPassword?: string;
    userOrgLevelIds: string[];
}

export interface UserCreateRequest extends UserUpdateRequest { }

export interface UserProfileUpdateRequest {
    email: string;
    password?: string;
    confirmPassword?: string;
}

export interface UserOrgLevelItem {
    id: string;
    displayName: string;
}

export interface UserPermissionItem {
    orgLevelPermissions: Record<string, number>;
    funcPermissions: Record<string, number>;
}

export interface UserRolePermissionItem {
    id: string;
    displayName: string;
    permissions: number;
}

export interface UserListResponse {
    total: number;
    totalPage: number;
    currentPage: number;
    pageSize: number;
    items: UserItem[];
}