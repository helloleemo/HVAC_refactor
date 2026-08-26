import type { StatusTypes, TranslationResponse } from "./shared";

export interface OrgLevelItem {
    icon: string,
    status: StatusTypes,
    depth: number,
    orgTypeId: string,
    id: string,
    displayName: string,
    description: string,
    parentId: string | null,
    typeCode: string,
    children: OrgLevelItem[]
}

export interface OrgLevelDetail extends Omit<OrgLevelItem, "typeCode"> {
    // metadata: string;
    createdAt: string;
    updatedAt: string;
    userIds: string[];
    translations: TranslationResponse[];
}

export interface OrgLevelUpdateRequest {
    icon: string;
    status: StatusTypes;
    depth: number;
    orgTypeId: string;
    translations: TranslationResponse[];
    userIds: string[];
}

export interface OrgLevelAddRequest extends OrgLevelUpdateRequest {
    parentId: string;
}

export interface OrgTypeItem {
    id: string;
    typeCode: string;
    displayName: string;
    description: string;
    metadata: string;
    status: StatusTypes;
}