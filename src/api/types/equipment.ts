import type { AiTrainingFlagTypes, StatusTypes, TagTypeTypes, TranslationResponse } from "@/api/types"


export interface EquipmentItem {
    id: string
    categoryId: string
    name: string
    categoryName: string
    equipmentCode: string
    imageUri: string
    description: string
    status: StatusTypes
    createdAt: string
    updatedAt: string
}

export interface EquipmentUpdateRequest {
    translations: TranslationResponse[]
    equipmentCode: string
    imageBase64: string
    status: StatusTypes
}

export interface EquipmentAddRequest extends EquipmentUpdateRequest {
    equipmentCategoryId: string
}

export interface EquipmentDetail {
    id: string
    categoryId: string
    displayName: string
    categoryName: string
    equipmentCode: string
    imageUri: string
    description: string
    status: StatusTypes
    createdAt: string
    updatedAt: string
    tags: TagItem[]
    translations: TranslationResponse[]
}

export interface TagItem {
    id: string
    name: string
    nodeName: string
    tagType: TagTypeTypes
    aiTraining: AiTrainingFlagTypes
    status: StatusTypes
    createdAt: string
    updatedAt: string
}