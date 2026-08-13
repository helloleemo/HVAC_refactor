import type { aiTraining, status, tagType, translations } from "./shared";
import type { scheduledTask } from "./schedule";
import type { connectionConfig } from "./source";


/**
 * -----------------------
 * Tags from our system
 * -----------------------
 */

// tag list item
export interface TagListItem {
    id: string;
    tagType: tagType;
    aiTraining: aiTraining;
    displayName: string;
    unit: string;
    status: status;
    createdAt: string;
    updatedAt: string;
}

export type TagListItemWithinEquipment =
    Pick<TagInfo, 'id' | 'tagType' | 'aiTraining' | 'status' | 'createdAt' | 'updatedAt'> & {
        nodeName: string | null | undefined;
        name: string;
    }

// get tag info
export interface TagInfo {
    scheduledTaskId: string;
    tagPath: string;
    tagType: tagType;
    formula: string;
    formulaTags: string;
    formulaTagLookup: string;
    metadata: string;
    unit: string;
    aiTraining: aiTraining;
    status: status;
    translations: translations[],
    id: string;
    displayName: string;
    createdAt: string;
    updatedAt: string;
    scheduledTask: scheduledTask,
    connectionConfig: connectionConfig
}

// create atg
export interface createTagDto {
    scheduledTaskId: string,
    tagPath: string,
    tagType: tagType,
    formula: string,
    formulaTags: string,
    formulaTagLookup: Record<string, string> | string,
    metadata: string,
    unit: string,
    aiTraining: aiTraining,
    status: status,
    translations: translations[],
    equipmentId: string
}

// update tag
export type updateTagDto = Omit<Partial<createTagDto>, 'equipmentId'>;


// get historical value of tag
export interface TagRangeValue {
    tagIds: string[];
    startTime: string;
    endTime: string;
}
export interface TagRangeValueResponseItem {
    dataTagId: string;
    values: TagRangeValueResponseItemValue[]
}

type TagRangeValueResponseItemValue = {
    dataType: number;
    numericValue: number;
    stringValue: string;
    arrayValue: string;
    unit: string;
    time: string;
}

// get last value of tag
export type TagCurrentValuePayload = Pick<TagRangeValue, 'tagIds'>;
export interface TagCurrentValueResponseItem {
    dataType: string;
    numericValue: number | null;
    stringValue: string | null;
    arrayValue: string
    unit: string
    time: string
    dataTagId: string
}





// Validate formula
export interface ValidateFormula {
    formula: string;
    formulaTags: formulaTagsType[];
}

type formulaTagsType = {
    tag: string;
    value: number;
}

/**
 * -----------------------
 * Tags from VT
 * -----------------------
 */

export interface VtTag {
    name: string;
    description: string;
    type: string;
}

export interface VtTagListParams {
    connectionConfigId: string;
}

export interface VtCurrentValueParams {
    connectionConfigId: string;
    tags: string[];
}

export interface VtCurrentValue {
    tagName: string;
    timestamp: string | null;
    value: string | number | boolean | null;
    message?: string;
}
