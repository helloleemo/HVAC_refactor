import type { ParamTypeTypes, StatusTypes, TranslationResponse } from "./shared";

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
    parameters: EquipmentCategoryParameter[];
    translations: TranslationResponse[];
}

export interface EquipmentCategoryParameter {
    id: string;
    displayName: string;
    description: string;
    translations: TranslationResponse[];
    equipmentCategoryId: string;
    paramType: ParamTypeTypes;
    units: string[];
    status: StatusTypes;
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
    paramType: ParamTypeTypes;
    units: string[];
    status: StatusTypes;
    translations: TranslationResponse[];
}

export interface EquipmentCategoryUpdateParameters extends EquipmentCategoryAddParameters { }