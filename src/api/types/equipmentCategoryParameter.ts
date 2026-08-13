import type { translations } from "./shared";
import type { paramType, status } from "./shared";


// get equipment category parameter info

export interface EquipmentCategoryParameterListItem {
    id: string,
    displayName: string,
    description: string,
    equipmentCategoryId: string,
    paramType: paramType,
    units: string[],
    status: status,
    translations?: translations[];
}

// create equipment category parameter
export interface CreateEquipmentCategoryParameterPayload {
    equipmentCategoryId: string,
    paramType: paramType,
    units: string[],
    status: status,
    translations: translations[]
}

// update equipment category parameter
export type UpdateEquipmentCategoryParameterPayload = Partial<CreateEquipmentCategoryParameterPayload>;