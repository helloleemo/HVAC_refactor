import type { EquipmentCategoryParameterListItem } from "./equipmentCategoryParameter"
import type { translations } from "./shared";


// get equipment category list
export interface EquipmentCategoryListItem {
    id: string,
    categoryCode: string,
    displayName: string,
    description: string
}

// create equipment category
export interface CreateEquipmentCategoryPayload {
    categoryCode: string,
    metadata: string,
    status: number,
    translations: translations[]
}

// update equipment category
export type UpdateEquipmentCategoryPayload = Partial<CreateEquipmentCategoryPayload>;


// get equipment category info
export interface EquipmentCategoryInfo {
    id: string,
    categoryCode: string,
    displayName: string,
    description: string,
    metadata: string,
    status: number,
    createdAt: string,
    updatedAt: string,
    parameters: EquipmentCategoryParameterListItem[],
    translations: translations[]
}
