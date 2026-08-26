import type { TranslationResponse } from "@/api/types/shared";

export type ValueMode = "source" | "custom";

export type TemplateParameter = {
    id: string;
    displayName: string;
    description: string;
    units: string[];
};

export type ParameterCardSetting = {
    mode: ValueMode;
    scheduledTaskId: string;
    sourceId: string;
    tagPath: string;
    formula: string;
    formulaTagIds: string[];
    formulaTagLookup: Record<string, string>;
    previewValue: string;
};

export type ParameterCard = {
    id: string;
    sourceType: "template" | "custom";
    translations: TranslationResponse[];
    description: string;
    units: string[];
    unit: string;
    setting: ParameterCardSetting;
    saved: boolean;
};

export type FormulaEntry = {
    id: string;
    kind: "tag" | "text";
    label: string;
    tagId?: string;
};
