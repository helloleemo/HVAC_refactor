import type { StatusTypes, TranslationResponse } from "./shared";

export interface EquipmentCategory {
    id: string;
    categoryCode: string;
    displayName: string;
    description: string;
}

export interface EquipmentCategoryDetail extends EquipmentCategory {
    metadata: string;
    status: StatusTypes;
    createdAt: string;
    updatedAt: string;
    parameters: string;
    translations: TranslationResponse[];
}

export interface EquipmentCategoryUpdateRequest {
    categoryCode: string;
    metadata: string;
    status: StatusTypes;
    translations: TranslationResponse[];
}

export interface EquipmentCategoryAddRequest extends EquipmentCategoryUpdateRequest { }

export interface EquipmentCategoryAddParameters {
    equipmentCategoryId: string;
    paramType: number;
    units: string[];
    status: StatusTypes;
    translations: TranslationResponse[];
}

export interface EquipmentCategoryUpdateParameters extends EquipmentCategoryAddParameters { }