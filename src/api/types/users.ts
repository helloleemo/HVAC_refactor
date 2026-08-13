import type { status, UserRole } from "./shared"



// Users
export interface UserListResponse {
    username: string,
    email: string,
    role: UserRole
    orgLevelDepth: number,
    status: status,
    id: string,
    createdAt: string,
    updatedAt: string
}

interface User {
    username: string,
    email: string,
    role: UserRole,
    orgLevelDepth: number,
    status: status,
    userOrgLevelIds: string[],
}

export interface UserResponse extends User {
    id: string,
    createdAt: string,
    updatedAt: string
}

export interface EditUserRequest extends Partial<User> {
    email?: string,
    password?: string,
    confirmPassword?: string,
}

export type CreateUserRequest = Required<EditUserRequest>

// org levels
export interface OrgLevelListItem {
    id: string,
    displayName: string
}

// permissions
export type PermissionListItem = OrgLevelListItem & {
    permissions: number;
}

// all permissions
export interface AllPermissionsResponse {
    funcPermissions: Record<string, number>;
    orgLevelPermissions: Record<string, number>;
}
