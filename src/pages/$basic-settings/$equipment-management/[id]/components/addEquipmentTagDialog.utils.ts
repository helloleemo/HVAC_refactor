import type { EquipmentCategoryDetail } from "@/api/types/equipmentCategory";
import type { TagItem } from "@/api/types/tag";
import type { FormulaEntry, ParameterCard, TemplateParameter } from "./addEquipmentTagDialog.types";

export const EMPTY_ID = "00000000-0000-0000-0000-000000000000";
export const DEFAULT_METADATA = '{"version":"1.0"}';

export const parseCategoryParameters = (detail: EquipmentCategoryDetail): TemplateParameter[] => {
    if (!detail.parameters) return [];

    let parsed: unknown = detail.parameters;
    if (typeof detail.parameters === "string") {
        try {
            parsed = JSON.parse(detail.parameters);
        } catch (error) {
            console.error("Failed to parse equipment category parameters", error);
            return [];
        }
    }

    if (!Array.isArray(parsed)) return [];

    return parsed
        .map((item, index) => {
            const raw = (item ?? {}) as Record<string, unknown>;
            const translations = Array.isArray(raw.translations)
                ? raw.translations as Array<Record<string, unknown>>
                : [];
            const en = translations.find((entry) => String(entry.locale ?? "") === "en-US");

            return {
                id: String(raw.id ?? raw.parameterId ?? raw.paramId ?? `template-${index}`),
                displayName: String(raw.displayName ?? en?.displayName ?? ""),
                description: String(raw.description ?? en?.description ?? ""),
                units: Array.isArray(raw.units)
                    ? raw.units.map((unit) => String(unit)).filter((unit) => !!unit.trim())
                    : [],
            };
        })
        .filter((parameter) => !!parameter.displayName.trim());
};

export const createInitialTranslations = (displayName: string) => ([
    {
        id: EMPTY_ID,
        locale: "en-US",
        displayName,
        description: "",
    },
]);

export const getCardEnDisplayName = (card: ParameterCard) => {
    return card.translations.find((item) => item.locale === "en-US")?.displayName?.trim() ?? "";
};

export const normalizeFormulaForApi = (formula: string, formulaTagOptions: TagItem[]): string => {
    if (!formula.trim()) return "";
    return formula.replace(/\[([^\]]+)\]/g, (_, rawToken) => {
        const token = String(rawToken).trim();
        const matched = formulaTagOptions.find((tag) => {
            const label = (tag.displayName || "").trim();
            return label === token || tag.id === token;
        });
        return matched ? `[${matched.id}]` : `[${token}]`;
    });
};

export const formatFormulaForDisplay = (
    formula: string,
    formulaTagLookup: Record<string, string> | null | undefined,
): string => {
    if (!formula?.trim()) return "";

    return formula.replace(/\[([^\]]+)\]/g, (_, rawToken) => {
        const token = String(rawToken).trim();
        const displayName = formulaTagLookup?.[token]?.trim();
        return displayName ? `[${displayName}]` : `[${token}]`;
    });
};

export const buildFormulaEntries = (expression: string, formulaTagOptions: TagItem[]): FormulaEntry[] => {
    if (!expression.trim()) return [];
    const mapByName = Object.fromEntries(
        formulaTagOptions.map((tag) => [String(tag.displayName || tag.id).trim(), tag.id]),
    );

    const entries: FormulaEntry[] = [];
    const tagPattern = /\[[^\]]+\]/g;
    let lastIndex = 0;

    for (const match of expression.matchAll(tagPattern)) {
        const rawToken = match[0];
        const tokenText = rawToken.slice(1, -1).trim();
        const tagId = mapByName[tokenText] || formulaTagOptions.find((tag) => tag.id === tokenText)?.id;

        if (match.index !== undefined && match.index > lastIndex) {
            const textValue = expression.slice(lastIndex, match.index);
            if (textValue) {
                entries.push({ id: `text-${lastIndex}`, kind: "text", label: textValue });
            }
        }

        entries.push({
            id: `tag-${tagId || tokenText}-${match.index ?? lastIndex}`,
            kind: "tag",
            label: tokenText,
            tagId,
        });

        lastIndex = (match.index ?? 0) + rawToken.length;
    }

    if (lastIndex < expression.length) {
        const textValue = expression.slice(lastIndex);
        if (textValue) {
            entries.push({ id: `text-${lastIndex}`, kind: "text", label: textValue });
        }
    }

    return entries;
};
