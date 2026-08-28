import { useEffect, useMemo, useRef, useState } from "react";
import { connectionConfigService } from "@/api/services/connectionConfigService";
import { equipmentCategoryService } from "@/api/services/equipmentCategoryService";
import { equipmentService } from "@/api/services/equipmentService";
import { scheduleTaskService } from "@/api/services/scheduleTaskService";
import { tagService } from "@/api/services/tagService";
import { vtscadaService } from "@/api/services/vtscadaRestService";
import type { ConnectionConfigItem } from "@/api/types/connectionConfig";
import type { ScheduledTaskItem } from "@/api/types/scheduleTask";
import { AiTrainingFlagNum, ConfigStatusNum } from "@/api/types/shared";
import type { TagAddRequest, TagItem } from "@/api/types/tag";
import {
    DEFAULT_METADATA,
    EMPTY_ID,
    buildFormulaEntries,
    createInitialTranslations,
    getCardEnDisplayName,
    normalizeFormulaForApi,
    parseCategoryParameters,
} from "./TagAddDialog/addEquipmentTagDialog.utils";
import type { ParameterCard, TemplateParameter, ValueMode } from "./TagAddDialog/addEquipmentTagDialog.types";
import { useTranslation } from "react-i18next";

interface UseAddEquipmentTagDialogStateArgs {
    dialogOpen: boolean;
    equipmentId: string;
    equipmentCategoryId?: string;
    onClose: () => void;
    onRefresh?: () => void | Promise<void>;
}

export const useAddEquipmentTagDialogState = ({
    dialogOpen,
    equipmentId,
    equipmentCategoryId,
    onClose,
    onRefresh,
}: UseAddEquipmentTagDialogStateArgs) => {
    const { t } = useTranslation("basicSettings");
    const [errorText, setErrorText] = useState<string>("");

    const [scheduleOptions, setScheduleOptions] = useState<ScheduledTaskItem[]>([]);
    const [isLoadingSchedules, setIsLoadingSchedules] = useState(false);
    const [sourceOptions, setSourceOptions] = useState<ConnectionConfigItem[]>([]);
    const [isLoadingSources, setIsLoadingSources] = useState(false);
    const [templateParameters, setTemplateParameters] = useState<TemplateParameter[]>([]);
    const [isLoadingTemplateParameters, setIsLoadingTemplateParameters] = useState(false);
    const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
    const [equipmentDisplayName, setEquipmentDisplayName] = useState<string>("");

    const [cards, setCards] = useState<ParameterCard[]>([]);
    const [submittingCardIds, setSubmittingCardIds] = useState<Record<string, boolean>>({});

    const [settingDialogOpen, setSettingDialogOpen] = useState(false);
    const [editingCardId, setEditingCardId] = useState<string | null>(null);
    const [settingMode, setSettingMode] = useState<ValueMode>("source");
    const [settingScheduleTaskId, setSettingScheduleTaskId] = useState<string>("");
    const [settingSourceId, setSettingSourceId] = useState<string>("");
    const [settingTagPath, setSettingTagPath] = useState<string>("");
    const [settingFormula, setSettingFormula] = useState<string>("");
    const [settingTagValue, setSettingTagValue] = useState<string>("");
    const [settingErrorText, setSettingErrorText] = useState<string>("");
    const [settingTagOptions, setSettingTagOptions] = useState<string[]>([]);
    const [isLoadingSettingTags, setIsLoadingSettingTags] = useState(false);
    const [isLoadingSettingValue, setIsLoadingSettingValue] = useState(false);

    const [formulaTagOptions, setFormulaTagOptions] = useState<TagItem[]>([]);
    const [isLoadingFormulaTags, setIsLoadingFormulaTags] = useState(false);
    const [selectedFormulaTagIds, setSelectedFormulaTagIds] = useState<string[]>([]);
    const [formulaEntries, setFormulaEntries] = useState<Array<{ id: string; kind: "tag" | "text"; label: string; tagId?: string }>>([]);
    const [formulaValuesByTagId, setFormulaValuesByTagId] = useState<Record<string, number>>({});
    const [manualValuesByTagId, setManualValuesByTagId] = useState<Record<string, string>>({});
    const [editingFormulaTagId, setEditingFormulaTagId] = useState<string | null>(null);
    const [formulaValidationText, setFormulaValidationText] = useState<string>("");
    const [isFormulaValidated, setIsFormulaValidated] = useState(false);
    const [isValidatingFormula, setIsValidatingFormula] = useState(false);
    const formulaInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

    const formulaTagLookup = useMemo(
        () => Object.fromEntries(formulaTagOptions.map((tag) => [tag.id, tag.displayName || tag.id])),
        [formulaTagOptions],
    );

    const normalizedFormulaForApi = useMemo(
        () => normalizeFormulaForApi(settingFormula, formulaTagOptions),
        [settingFormula, formulaTagOptions],
    );

    const resetForm = () => {
        setCards([]);
        setSubmittingCardIds({});
        setTemplateDialogOpen(false);
        setSelectedTemplateId("");
        setEquipmentDisplayName("");

        setSettingDialogOpen(false);
        setEditingCardId(null);
        setSettingMode("source");
        setSettingScheduleTaskId("");
        setSettingSourceId("");
        setSettingTagPath("");
        setSettingFormula("");
        setSettingTagValue("");
        setSettingErrorText("");
        setSettingTagOptions([]);

        setSelectedFormulaTagIds([]);
        setFormulaEntries([]);
        setFormulaValuesByTagId({});
        setManualValuesByTagId({});
        setEditingFormulaTagId(null);
        setFormulaValidationText("");
        setIsFormulaValidated(false);

        setErrorText("");
    };

    useEffect(() => {
        if (!dialogOpen) {
            resetForm();
            return;
        }

        const fetchEquipmentInfo = async () => {
            try {
                const detail = await equipmentService.getById(equipmentId, { i18n: false });
                setEquipmentDisplayName(detail?.displayName?.trim() || "");
            } catch (error) {
                console.error("Failed to fetch equipment info", error);
                setEquipmentDisplayName("");
            }
        };

        const fetchSourcesAndSchedules = async () => {
            try {
                setIsLoadingSources(true);
                setIsLoadingSchedules(true);
                setErrorText("");

                const [sourceData, scheduleData] = await Promise.all([
                    connectionConfigService.getList({ page: 0, pageSize: 0 }),
                    scheduleTaskService.getList(),
                ]);

                setSourceOptions(sourceData.items ?? []);
                setScheduleOptions(scheduleData ?? []);
            } catch (error) {
                console.error("Failed to fetch sources or schedules", error);
                setScheduleOptions([]);
                setSourceOptions([]);
                setErrorText(t("equipmentManagement.tagDialog.messages.fetchSourcesOrSchedulesFailed"));
            } finally {
                setIsLoadingSources(false);
                setIsLoadingSchedules(false);
            }
        };

        const fetchTemplateParameters = async () => {
            if (!equipmentCategoryId) {
                setTemplateParameters([]);
                return;
            }

            try {
                setIsLoadingTemplateParameters(true);
                const detail = await equipmentCategoryService.getById(equipmentCategoryId, { i18n: true });
                setTemplateParameters(parseCategoryParameters(detail));
            } catch (error) {
                console.error("Failed to fetch equipment category parameters", error);
                setTemplateParameters([]);
                setErrorText(t("equipmentManagement.tagDialog.messages.fetchTemplateFailed"));
            } finally {
                setIsLoadingTemplateParameters(false);
            }
        };

        const fetchFormulaTags = async () => {
            try {
                setIsLoadingFormulaTags(true);
                const data = await tagService.getList({ page: 1, pageSize: 9999 });
                setFormulaTagOptions(data.items ?? []);
            } catch (error) {
                console.error("Failed to fetch formula tag options", error);
                setFormulaTagOptions([]);
            } finally {
                setIsLoadingFormulaTags(false);
            }
        };

        void fetchEquipmentInfo();
        void fetchSourcesAndSchedules();
        void fetchTemplateParameters();
        void fetchFormulaTags();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dialogOpen, equipmentCategoryId, equipmentId]);

    useEffect(() => {
        if (!settingDialogOpen || !settingSourceId || settingMode !== "source") {
            setSettingTagOptions([]);
            return;
        }

        const fetchTagsBySource = async () => {
            try {
                setIsLoadingSettingTags(true);
                setSettingErrorText("");
                const data = await vtscadaService.getTagList({
                    page: 1,
                    pageSize: 9999,
                    connectionConfigId: settingSourceId,
                });

                const names = (data ?? []).map((item) => item.name).filter(Boolean);
                setSettingTagOptions(names);
                if (!names.includes(settingTagPath)) {
                    setSettingTagPath(names[0] ?? "");
                }
            } catch (error) {
                console.error("Failed to fetch source tags", error);
                setSettingTagOptions([]);
                setSettingTagPath("");
                setSettingErrorText(t("equipmentManagement.tagDialog.messages.fetchSourceTagsFailed"));
            } finally {
                setIsLoadingSettingTags(false);
            }
        };

        void fetchTagsBySource();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [settingDialogOpen, settingSourceId, settingMode]);

    useEffect(() => {
        if (!settingDialogOpen || !settingSourceId || !settingTagPath || settingMode !== "source") {
            setSettingTagValue("");
            return;
        }

        const fetchCurrentValue = async () => {
            try {
                setIsLoadingSettingValue(true);
                const data = await vtscadaService.getValue({
                    connectionConfigId: settingSourceId,
                    tags: [settingTagPath],
                });
                setSettingTagValue(String(data?.[0]?.value ?? "-"));
            } catch (error) {
                console.error("Failed to fetch source tag value", error);
                setSettingTagValue("-");
                setSettingErrorText(t("equipmentManagement.tagDialog.messages.fetchRealtimeFailed"));
            } finally {
                setIsLoadingSettingValue(false);
            }
        };

        void fetchCurrentValue();
    }, [settingDialogOpen, settingSourceId, settingTagPath, settingMode]);

    useEffect(() => {
        if (settingMode !== "custom") {
            setFormulaEntries([]);
            return;
        }
        setFormulaEntries(buildFormulaEntries(settingFormula, formulaTagOptions));
    }, [settingFormula, settingMode, formulaTagOptions]);

    const canConfirmSetting = useMemo(() => {
        if (!settingScheduleTaskId) return false;
        if (settingMode === "source") {
            return !!settingSourceId && !!settingTagPath;
        }
        return !!settingFormula.trim() && selectedFormulaTagIds.length > 0 && isFormulaValidated;
    }, [
        settingMode,
        settingScheduleTaskId,
        settingSourceId,
        settingTagPath,
        settingFormula,
        selectedFormulaTagIds,
        isFormulaValidated,
    ]);

    const createCardFromTemplate = (template: TemplateParameter): ParameterCard => {
        const composedDisplayName = [equipmentDisplayName, template.displayName].filter(Boolean).join(" ");

        return {
            id: template.id,
            sourceType: "template",
            translations: createInitialTranslations(composedDisplayName || template.displayName),
            description: template.description,
            units: template.units,
            unit: template.units[0] ?? "",
            setting: {
                mode: "source",
                scheduledTaskId: "",
                sourceId: "",
                tagPath: "",
                formula: "",
                formulaTagIds: [],
                formulaTagLookup: {},
                previewValue: "",
            },
            saved: false,
        };
    };

    const createCustomCard = (): ParameterCard => ({
        id: crypto.randomUUID(),
        sourceType: "custom",
        translations: createInitialTranslations(""),
        description: "",
        units: [],
        unit: "",
        setting: {
            mode: "source",
            scheduledTaskId: "",
            sourceId: "",
            tagPath: "",
            formula: "",
            formulaTagIds: [],
            formulaTagLookup: {},
            previewValue: "",
        },
        saved: false,
    });

    const handleAddTemplateCard = (template: TemplateParameter) => {
        if (!template?.id) return;

        setCards((prev) => {
            if (prev.some((item) => item.id === template.id)) {
                return prev;
            }
            return [...prev, createCardFromTemplate(template)];
        });
        setSelectedTemplateId(template.id);
        setTemplateDialogOpen(false);
    };

    const handleAddCustomCard = () => {
        setCards((prev) => [...prev, createCustomCard()]);
    };

    const handleDeleteCard = (cardId: string) => {
        if (submittingCardIds[cardId]) return;
        setCards((prev) => prev.filter((card) => card.id !== cardId));
    };

    const handleChangeCardField = (cardId: string, patch: Partial<ParameterCard>) => {
        setCards((prev) => prev.map((card) => {
            if (card.id !== cardId) return card;
            return {
                ...card,
                ...patch,
                saved: false,
            };
        }));
    };

    const handleOpenSettingDialog = (cardId: string) => {
        const card = cards.find((item) => item.id === cardId);
        if (!card) return;

        const defaultScheduleId = scheduleOptions[0]?.id ?? "";
        const defaultSourceId = sourceOptions[0]?.id ?? "";

        setEditingCardId(cardId);
        setSettingErrorText("");

        setSettingMode(card.setting.mode);
        setSettingScheduleTaskId(card.setting.scheduledTaskId || defaultScheduleId);
        setSettingSourceId(card.setting.sourceId || defaultSourceId);
        setSettingTagPath(card.setting.tagPath || "");
        setSettingFormula(card.setting.mode === "custom" ? card.setting.previewValue : card.setting.formula || "");
        setSettingTagValue(card.setting.previewValue || "");

        setSelectedFormulaTagIds(card.setting.formulaTagIds ?? []);
        setFormulaValuesByTagId({});
        setManualValuesByTagId({});
        setEditingFormulaTagId(null);
        setFormulaValidationText("");
        setIsFormulaValidated(false);

        setSettingDialogOpen(true);
    };

    const handleCloseSettingDialog = () => {
        setSettingDialogOpen(false);
        setEditingCardId(null);
        setSettingTagOptions([]);
        setSettingErrorText("");
    };

    const insertFormulaTextAtCursor = (value: string) => {
        const input = formulaInputRef.current;
        const start = input?.selectionStart ?? settingFormula.length;
        const end = input?.selectionEnd ?? settingFormula.length;
        const next = settingFormula.slice(0, start) + value + settingFormula.slice(end);

        setSettingFormula(next);
        setFormulaValidationText("");
        setIsFormulaValidated(false);

        requestAnimationFrame(() => {
            input?.focus();
            const nextPos = start + value.length;
            input?.setSelectionRange?.(nextPos, nextPos);
        });
    };

    const appendFormulaText = (token: string) => {
        const cleanToken = token.trim();
        if (!cleanToken) return;
        insertFormulaTextAtCursor(cleanToken);
    };

    const handleSelectFormulaTag = async (tag: TagItem) => {
        if (selectedFormulaTagIds.includes(tag.id)) return;

        const tagLabel = tag.displayName?.trim() || tag.id;
        setSelectedFormulaTagIds((prev) => [...prev, tag.id]);
        insertFormulaTextAtCursor(`[${tagLabel}]`);

        try {
            const values = await tagService.getLatestValue({ tagIds: [tag.id] });
            const latestValue = values.find((item) => item.dataTagId === tag.id)?.numericValue;
            if (typeof latestValue === "number") {
                setFormulaValuesByTagId((prev) => ({ ...prev, [tag.id]: latestValue }));
                setManualValuesByTagId((prev) => ({ ...prev, [tag.id]: String(latestValue) }));
            }
        } catch (error) {
            console.error("Failed to fetch latest value for formula tag", error);
        }
    };

    const handleRemoveFormulaToken = (entryId: string) => {
        const targetEntry = formulaEntries.find((entry) => entry.id === entryId);
        if (!targetEntry || targetEntry.kind !== "tag") return;

        const labelPattern = targetEntry.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        setSettingFormula((prev) => prev.replace(new RegExp(`\\[${labelPattern}\\]`, "g"), ""));

        if (targetEntry.tagId) {
            setSelectedFormulaTagIds((prev) => prev.filter((id) => id !== targetEntry.tagId));
            setFormulaValuesByTagId((prev) => {
                const next = { ...prev };
                delete next[targetEntry.tagId!];
                return next;
            });
            setManualValuesByTagId((prev) => {
                const next = { ...prev };
                delete next[targetEntry.tagId!];
                return next;
            });
        }

        setFormulaValidationText("");
        setIsFormulaValidated(false);
    };

    const getTagInputValue = (tagId: string) => {
        if (manualValuesByTagId[tagId] !== undefined) return manualValuesByTagId[tagId];
        if (typeof formulaValuesByTagId[tagId] === "number") return String(formulaValuesByTagId[tagId]);
        return "";
    };

    const handleManualValueChange = (tagId: string, value: string) => {
        setManualValuesByTagId((prev) => ({ ...prev, [tagId]: value }));
        setFormulaValidationText("");
        setIsFormulaValidated(false);
    };

    const commitManualValue = (tagId: string) => {
        const value = manualValuesByTagId[tagId] ?? "";
        if (value.trim() !== "" && !Number.isNaN(Number(value))) {
            setFormulaValuesByTagId((prev) => ({ ...prev, [tagId]: Number(value) }));
        }
        setEditingFormulaTagId(null);
    };

    const hasTagNumericValue = (tagId?: string) => {
        if (!tagId) return false;
        const manualValue = manualValuesByTagId[tagId];
        if (manualValue !== undefined && manualValue !== "") {
            return !Number.isNaN(Number(manualValue));
        }
        return typeof formulaValuesByTagId[tagId] === "number";
    };

    const handleValidateFormula = async () => {
        if (!settingScheduleTaskId || selectedFormulaTagIds.length === 0 || !settingFormula.trim()) {
            setFormulaValidationText(t("equipmentManagement.tagDialog.messages.validateNeedScheduleAndTagAndFormula"));
            setIsFormulaValidated(false);
            return;
        }

        const formulaValueMap: Record<string, number> = {};
        for (const tagId of selectedFormulaTagIds) {
            const rawValue = manualValuesByTagId[tagId];
            const resolvedValue = rawValue !== undefined && rawValue !== "" ? Number(rawValue) : formulaValuesByTagId[tagId];
            if (typeof resolvedValue !== "number" || Number.isNaN(resolvedValue)) {
                setFormulaValidationText(t("equipmentManagement.tagDialog.messages.validateNeedNumericValues"));
                setIsFormulaValidated(false);
                return;
            }
            formulaValueMap[tagId] = resolvedValue;
        }

        try {
            setIsValidatingFormula(true);
            await tagService.validateFormula({
                formula: normalizedFormulaForApi,
                formulaTags: selectedFormulaTagIds.map((id) => ({
                    tag: id,
                    value: formulaValueMap[id],
                })),
            });
            setFormulaValidationText(t("equipmentManagement.tagDialog.messages.validateSuccess"));
            setIsFormulaValidated(true);
        } catch (error) {
            console.error("Failed to validate formula", error);
            setFormulaValidationText(t("equipmentManagement.tagDialog.messages.validateFailed"));
            setIsFormulaValidated(false);
        } finally {
            setIsValidatingFormula(false);
        }
    };

    const handleConfirmSetting = () => {
        if (!editingCardId) return;

        if (!settingScheduleTaskId) {
            setSettingErrorText(t("equipmentManagement.tagDialog.messages.needSchedule"));
            return;
        }

        if (settingMode === "source" && (!settingSourceId || !settingTagPath)) {
            setSettingErrorText(t("equipmentManagement.tagDialog.messages.needSourceAndTag"));
            return;
        }

        if (settingMode === "custom" && (!settingFormula.trim() || selectedFormulaTagIds.length === 0 || !isFormulaValidated)) {
            setSettingErrorText(t("equipmentManagement.tagDialog.messages.needValidatedFormula"));
            return;
        }

        setCards((prev) => prev.map((card) => {
            if (card.id !== editingCardId) return card;

            const fallbackName = settingTagPath.split("\\").at(-1) || settingTagPath;
            const hasEnDisplayName = getCardEnDisplayName(card);
            const nextTranslations = !hasEnDisplayName && settingMode === "source"
                ? card.translations.some((item) => item.locale === "en-US")
                    ? card.translations.map((item) => (
                        item.locale === "en-US"
                            ? { ...item, displayName: fallbackName }
                            : item
                    ))
                    : [...card.translations, { id: EMPTY_ID, locale: "en-US", displayName: fallbackName, description: "" }]
                : card.translations;

            return {
                ...card,
                translations: nextTranslations,
                setting: {
                    mode: settingMode,
                    scheduledTaskId: settingScheduleTaskId,
                    sourceId: settingMode === "source" ? settingSourceId : "",
                    tagPath: settingMode === "source" ? settingTagPath : "",
                    formula: settingMode === "custom" ? normalizedFormulaForApi : "",
                    formulaTagIds: settingMode === "custom" ? selectedFormulaTagIds : [],
                    formulaTagLookup: settingMode === "custom"
                        ? Object.fromEntries(selectedFormulaTagIds.map((id) => [id, formulaTagLookup[id] || id]))
                        : {},
                    previewValue: settingMode === "source" ? (settingTagValue || "-") : settingFormula,
                },
                saved: false,
            };
        }));

        handleCloseSettingDialog();
    };

    const canSubmitCard = (card: ParameterCard) => {
        if (!getCardEnDisplayName(card)) return false;
        if (!card.setting.scheduledTaskId) return false;
        if (card.setting.mode === "source") {
            return !!card.setting.sourceId && !!card.setting.tagPath;
        }
        return !!card.setting.formula.trim() && card.setting.formulaTagIds.length > 0;
    };

    const handleSubmitCard = async (cardId: string) => {
        const card = cards.find((item) => item.id === cardId);
        if (!card) return;

        if (!canSubmitCard(card)) {
            setErrorText(t("equipmentManagement.tagDialog.messages.needEnglishAndSetting"));
            return;
        }

        try {
            setErrorText("");
            setSubmittingCardIds((prev) => ({ ...prev, [cardId]: true }));


            // 來源的payload
            const payload: TagAddRequest = {
                equipmentId,
                scheduledTaskId: card.setting.scheduledTaskId,
                tagPath: card.setting.mode === "source" ? card.setting.tagPath : "",
                tagType: card.setting.mode === "source" ? 2 : 9,
                formula: card.setting.mode === "custom" ? card.setting.formula : "",
                formulaTags: card.setting.mode === "custom" ? JSON.stringify(card.setting.formulaTagIds) : "",
                formulaTagLookup: card.setting.mode === "custom"
                    ? Object.fromEntries(
                        card.setting.formulaTagIds.map((id) => [id, formulaTagLookup[id] || id])
                    )
                    : null,
                metadata: card.setting.mode === "source" ? DEFAULT_METADATA : "",
                unit: card.unit,
                aiTraining: AiTrainingFlagNum.NO,
                status: ConfigStatusNum.ENABLED,
                translations: card.translations
                    .map((item) => ({
                        ...item,
                        id: item.id || EMPTY_ID,
                        displayName: item.displayName.trim(),
                        description: (item.description ?? "").trim(),
                    }))
                    .filter((item) => item.locale === "en-US" || item.displayName !== "" || item.description !== ""),
            };

            await tagService.add(payload);
            await onRefresh?.();

            setCards((prev) => prev.map((item) => (
                item.id === cardId
                    ? { ...item, saved: true }
                    : item
            )));
        } catch (error) {
            console.error("Failed to add equipment tag from card", error);
            setErrorText(t("equipmentManagement.tagDialog.messages.submitFailed", {
                message: error instanceof Error ? error.message : String(error),
            }));
        } finally {
            setSubmittingCardIds((prev) => ({ ...prev, [cardId]: false }));
        }
    };

    const handleClose = () => {
        const hasSubmitting = Object.values(submittingCardIds).some(Boolean);
        if (hasSubmitting) return;
        onClose();
    };

    return {
        errorText,
        scheduleOptions,
        isLoadingSchedules,
        sourceOptions,
        isLoadingSources,
        templateParameters,
        isLoadingTemplateParameters,
        templateDialogOpen,
        setTemplateDialogOpen,
        selectedTemplateId,
        setSelectedTemplateId,
        cards,
        submittingCardIds,
        settingDialogOpen,
        settingMode,
        setSettingMode,
        settingScheduleTaskId,
        setSettingScheduleTaskId,
        settingSourceId,
        setSettingSourceId,
        settingTagPath,
        setSettingTagPath,
        settingFormula,
        setSettingFormula,
        settingTagValue,
        settingErrorText,
        setSettingErrorText,
        settingTagOptions,
        isLoadingSettingTags,
        isLoadingSettingValue,
        formulaTagOptions,
        isLoadingFormulaTags,
        selectedFormulaTagIds,
        setSelectedFormulaTagIds,
        formulaEntries,
        editingFormulaTagId,
        setEditingFormulaTagId,
        formulaValidationText,
        setFormulaValidationText,
        isFormulaValidated,
        setIsFormulaValidated,
        isValidatingFormula,
        formulaInputRef,
        canConfirmSetting,
        handleAddTemplateCard,
        handleAddCustomCard,
        handleDeleteCard,
        handleChangeCardField,
        handleOpenSettingDialog,
        handleCloseSettingDialog,
        appendFormulaText,
        handleSelectFormulaTag,
        handleRemoveFormulaToken,
        getTagInputValue,
        handleManualValueChange,
        commitManualValue,
        hasTagNumericValue,
        handleValidateFormula,
        handleConfirmSetting,
        canSubmitCard,
        handleSubmitCard,
        handleClose,
        setFormulaValuesByTagId,
        setManualValuesByTagId,
    };
};

export type UseAddEquipmentTagDialogStateResult = ReturnType<typeof useAddEquipmentTagDialogState>;
