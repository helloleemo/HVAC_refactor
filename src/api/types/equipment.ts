import type { status, translations } from "./shared";
import type { TagListItemWithinEquipment } from "./tag";


// Get equipment info
export interface EquipmentInfo {
    id: string;
    categoryId: string;
    categoryName: string;
    displayName: string;
    equipmentCode: string;
    imageUri: string;
    description: string;
    status: status;
    createdAt: string;
    updatedAt: string;
    tags?: TagListItemWithinEquipment[]
    translations?: translations[];
}

// Get list
export interface EquipmentListItem {
    id: string,
    categoryId: string,
    name: string,
    categoryName: string,
    equipmentCode: string,
    imageUri: string,
    description: string,
    status: status,
    createdAt: string,
    updatedAt: string
}


// Create equipment
export interface CreateEquipmentPayload {
    translations: translations[];
    equipmentCode: string;
    imageBase64: string;
    status: status;
    equipmentCategoryId: string;
}

// Update equipment
export type UpdateEquipmentPayload = Partial<CreateEquipmentPayload>;
