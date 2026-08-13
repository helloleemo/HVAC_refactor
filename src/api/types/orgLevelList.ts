import type { status, translations } from "./shared";


export interface OrgLevelListItem {
    id: string;
    displayName: string;
    description: string;
    parentId?: string;
    typeCode: string;
    icon: string;
    status: number;
    depth: number;
    orgTypeId?: string;
    orgType: number;
}

export interface OrgLevelInfoResponse {
    icon: string;
    status: status;
    depth: number;
    orgTypeId: string;
    id: string;
    parentId: string;
    displayName: string,
    description: string,
    createdAt: string,
    updatedAt: string,
    userIds: string[],
    translations: translations[]
}

export interface EditOrgLevelPayload {
    icon: string
    status: status,
    depth: number
    orgTypeId: string | null,
    translations: translations[],
    userIds: string[],
}

export interface CreateOrgLevelPayload {
    icon: string;
    status: status;
    depth: number;
    orgTypeId: string | null;
    parentId: string | null;
    translations: translations[];
    userIds: string[];
}

export interface OrgType {
    id: string;
    typeCode: string;
    displayName: string;
    description: string;
    metadata: string;
    status: status;
}